"""Bausatz für Elaris (der Wald, der sich erinnert): alles gewachsen statt gebaut – Wurzeln, Pilzdächer, Blütenlaternen, Glasgefäße der Forscher, Weltenbaum.
   python3 tools/zotik-welten/elaris.py [ziel.glb]   (pip install bpy)   Materialien: siehe weltkit.js, Tabelle ELARIS."""
from bausatz import *
ZIEL = ziel('elaris'); rr = random.Random(11)
def bogen(p0, p1, p2, p3, n=12):
    A = [Vector(p) for p in (p0, p1, p2, p3)]; return [tuple(A[0] * (1 - u) ** 3 + A[1] * 3 * u * (1 - u) ** 2 + A[2] * 3 * u * u * (1 - u) + A[3] * u ** 3) for u in [k / n for k in range(n + 1)]]
def ranke(t, P, r0, r1, m='rinde', n=8, knoten=.12, c=1.0):
    k = len(P); t.rohr(P, [(r0 + (r1 - r0) * i / (k - 1)) * (1 + knoten * sin(i * 2.3 + r0 * 9)) for i in range(k)], m, n, None, c)
def blatt(t, p, d, l, b, m='laub', falt=.25, c=1.0):
    p = Vector(p); d = Vector(d).normalized(); s = d.cross(Vector((0, 0, 1)));  s = s.normalized() if s.length > .05 else Vector((1, 0, 0)); u = s.cross(d)
    v = [p]; f = []
    for a, w, h in ((.22, .32, .02), (.5, .5, .06), (.78, .3, .0)): q = p + d * l * a + u * h * l; v += [q - s * b * w + u * falt * b * w, q, q + s * b * w + u * falt * b * w]
    v.append(p + d * l - u * .1 * l); f = [(0, 1, 2), (0, 2, 3), (1, 4, 5, 2), (2, 5, 6, 3), (4, 7, 8, 5), (5, 8, 9, 6), (7, 10, 8), (8, 10, 9)]; t.add(v, f, m, True, None, c)
def pilz(t, x, y, z, h, r, kipp=0.0, dr=0.0, hut='hut', n=20, punkte=9):
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(dr, 4, 'Z') @ Matrix.Rotation(kipp, 4, 'Y'); w = r * .2
    t.dreh([(w * 1.7, -.05 * h), (w * 1.35, h * .08), (w * 1.0, h * .35), (w * .85, h * .75), (w * 1.05, h * .98)], 'stiel', 12, M)
    t.dreh([(w * 1.1, h * .72), (w * 2.0, h * .68), (w * 2.15, h * .64), (w * 1.9, h * .66), (w * .9, h * .78)], 'stiel', 14, M)   # Ring
    H = r * .62; t.dreh([(r * .97, h * .93), (r * 1.03, h * .96), (r * .99, h * 1.0), (r * .86, h + H * .36), (r * .64, h + H * .66), (r * .36, h + H * .88), (r * .1, h + H * .98), (.001, h + H)], hut, n, M)
    v = []; f = []   # Lamellen
    for i in range(n * 2): a = pi * i / n; q = .97 if i % 2 else .93; v += [(w * cos(a), w * sin(a), h * 1.0), (r * q * cos(a), r * q * sin(a), h * .935 + (0 if i % 2 else r * .05))]
    for i in range(n * 2): j = (i + 1) % (n * 2); f.append((2 * i, 2 * i + 1, 2 * j + 1, 2 * j))
    t.add(v, f, 'lamelle', False, M)
    for i in range(punkte): a, u = i * 2.4 + dr, .25 + .6 * ((i * .618) % 1); q = M @ Vector((cos(a) * r * u, sin(a) * r * u, h + H * (1 - u ** 2.2) * .97)); s = r * (.07 + .05 * ((i * .37) % 1)); t.kugel(q.x, q.y, q.z, s, s, s * .5, 'punkt', 7, 4)
def stein(t, x, y, z, r, h, m='stein'):
    v = []; n = 7
    for k, (a, b) in enumerate(((1, 0), (1.04, .4), (.82, .8), (.4, 1))): v += [(x + r * a * cos(2 * pi * i / n + k * .2) * rr.uniform(.85, 1.1), y + r * a * sin(2 * pi * i / n + k * .2) * rr.uniform(.85, 1.1), z + h * b) for i in range(n)]
    t.add(v, [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(3) for i in range(n)] + [tuple(range(3 * n, 4 * n))], m)
def farn(t, x, y, z, s, n=7):
    for i in range(n):
        a = 2 * pi * i / n + rr.uniform(-.3, .3); P = bogen((x, y, z), (x + cos(a) * .2 * s, y + sin(a) * .2 * s, z + .5 * s), (x + cos(a) * .5 * s, y + sin(a) * .5 * s, z + .6 * s), (x + cos(a) * .9 * s, y + sin(a) * .9 * s, z + .15 * s), 5)
        for k in range(1, 6):
            p, q = Vector(P[k - 1]), Vector(P[k]); d = q - p; e = d.cross(Vector((0, 0, 1))).normalized()
            for sg in (-1, 1): blatt(t, q, d * .5 + e * sg * d.length, .3 * s * (1.15 - k * .15), .1 * s, 'laub', .1, .8 + .04 * k)

# ---------- Quell der Erinnerung: Wurzeln halten ein Becken, darin treibt ein junger leuchtender Spross ----------
t = Teil('brunnen')
t.dreh([(3.2, -.2), (3.15, .12), (2.9, .2)], 'moos', 30); t.dreh([(2.72, .1), (2.8, .55), (2.62, .74), (2.4, .74), (2.3, .5)], 'stein', 24); t.dreh([(2.42, .62), (.001, .62)], 'wasser', 32)
for i in range(18):   # verflochtener Wurzelkranz
    a = 2 * pi * i / 18; b = a + rr.uniform(.5, .95) * (1 if i % 2 else -1); r = 2.72; z = rr.uniform(.6, .95)
    P = [(cos(a + (b - a) * u) * (r + .5 * (1 - u) ** 3 + .12 * sin(u * 9 + i)), sin(a + (b - a) * u) * (r + .5 * (1 - u) ** 3 + .12 * sin(u * 9 + i)), -.1 + (z + .1) * sin(u * pi * .62) / sin(pi * .62)) for u in [k / 9 for k in range(10)]]; ranke(t, P, .2, .09, 'rinde', 7, .12, .8 + .2 * (i % 3) / 2)
for i in range(5):
    a = i * 1.257; P = bogen((cos(a) * .95, sin(a) * .95, .3), (cos(a + .5) * .7, sin(a + .5) * .7, 1.0), (cos(a + 1.2) * .3, sin(a + 1.2) * .3, 1.3), (cos(a + 2) * .16, sin(a + 2) * .16, 2.3), 9); ranke(t, P, .2, .07, 'rinde', 7)
for i in range(11):
    a = i * 2.4; h = 2.1 + .13 * i; l = .95 - .05 * i; P = bogen((cos(a) * .08, sin(a) * .08, h - .1), (cos(a) * .3, sin(a) * .3, h + .15), (cos(a) * l * .7, sin(a) * l * .7, h + .35), (cos(a) * l, sin(a) * l, h + .15), 5); ranke(t, P, .035, .012, 'rinde', 5)
    for k in range(2, 6): blatt(t, P[k], (cos(a + .9 * (-1) ** k), sin(a + .9 * (-1) ** k), .25), .36, .2, 'glimmlaub')
t.kugel(0, 0, 3.5, .17, .17, .24, 'leucht', 12, 8)
for i in range(6): a = i * pi / 3; blatt(t, (cos(a) * .06, sin(a) * .06, 3.25), (cos(a) * .7, sin(a) * .7, .9), .5, .26, 'bluete', .4)
for i in range(7): a = i * 2.2; r = 1.3 + .7 * ((i * .618) % 1); t.dreh([(.24, .635), (.2, .65), (.001, .64)], 'laub', 9, Matrix.Translation((cos(a) * r, sin(a) * r, 0)));  [blatt(t, (cos(a) * r, sin(a) * r, .65), (cos(q * 1.257), sin(q * 1.257), .8), .15, .09, 'bluete') for q in range(5) if i % 2 == 0]
for i in range(6): a = i * 1.05 + .3; farn(t, cos(a) * 3.0, sin(a) * 3.0, .1, .55, 5)
t.fertig(.65, .9)

# ---------- Blütenlaterne: gebogener Stängel, Glockenblüte als Lampe (Lampe bei x .66, z 2) ----------
t = Teil('laterne')
P = bogen((-.05, 0, -.05), (-.35, .05, 1.6), (.1, 0, 3.5), (.66, 0, 2.62), 14); ranke(t, P, .085, .03, 'staengel', 8, .06)
P = [(P[k][0] + cos(k * 1.1) * .1, P[k][1] + sin(k * 1.1) * .1, P[k][2]) for k in range(9)]; ranke(t, P, .035, .015, 'rinde', 5)
for k, (h, l) in enumerate(((.05, .55), (.05, .5), (.06, .6), (.04, .42), (.05, .5))): a = k * 1.257 + .3; blatt(t, (0, 0, h), (cos(a), sin(a), .55), l, .24, 'laub')
blatt(t, (-.13, .02, 1.5), (-.8, .4, .5), .5, .24); blatt(t, (-.06, 0, 2.2), (.3, -.9, .5), .4, .2)
M = Matrix.Translation((.66, 0, 0)); t.dreh([(.03, 2.64), (.07, 2.58), (.16, 2.42), (.19, 2.2), (.2, 2.02), (.27, 1.88), (.3, 1.84)], 'bluetenlampe', 12, M)
for i in range(6): a = i * pi / 3; blatt(t, (.66 + cos(a) * .26, sin(a) * .26, 1.9), (cos(a), sin(a), -.5), .2, .2, 'bluetenlampe', .1); blatt(t, (.66, 0, 2.64), (cos(a + .5), sin(a + .5), -1.0), .22, .1, 'laub')
t.dreh([(.04, 2.4), (.09, 2.1), (.1, 1.98), (.06, 1.9), (.001, 1.87)], 'lampe', 10, M); t.fertig(.8, 1)

# ---------- Wurzeltor: zwei verdrehte Stämme schließen sich zum Bogen, Runensteine, Blätterkrone (Öffnung wie beim Weltentor) ----------
t = Teil('tor')
t.dreh([(3.5, -.1), (3.4, .12), (3.05, .24), (2.8, .3), (.001, .34)], 'moos', 34)
for i in range(11): a = i * 2 * pi / 11; stein(t, cos(a) * 2.9, sin(a) * 2.9, .05, .32, .28 + .1 * (i % 2))
t.dreh([(1.9, .32), (1.9, .36), (.001, .37)], 'stein', 22)
for sx in (-1, 1):
    for q in range(5):
        ph = q * 2 * pi / 5; P = []
        for k in range(19):
            u = k / 18; a = u * pi / 2 * 1.04; R = 2.42; x = R * cos(a) if u > 0 else R; w = .27 * (1 - .45 * u); g = ph + u * 5.2 * sx; ry = 2.95 * (sin(a) if u < 1 else 1)
            cx, cz = (2.42 * cos(max(0, (u - .4) / .6) * pi / 2), 2.95 * u / .4 if u < .4 else 2.95 + 2.42 * sin((u - .4) / .6 * pi / 2)); n = Vector((1, 0, 0)) if u < .4 else Vector((cos((u - .4) / .6 * pi / 2), 0, sin((u - .4) / .6 * pi / 2)))
            p = Vector((cx, 0, cz)) + n * cos(g) * w + Vector((0, 1, 0)) * sin(g) * w; fl = max(0, 1 - u * 6) ** 2; p += Vector((cos(ph) * .55 * fl, sin(ph) * .55 * fl, 0)); P.append((sx * p.x, p.y, p.z))
        ranke(t, P, .2, .09, 'rinde', 7, .1, .82 + .06 * q)
    for q in range(4): a = q * 1.6 + .4; P = bogen((sx * 2.4, 0, .5), (sx * 2.4 + cos(a) * .4, sin(a) * .4, .5), (sx * 2.4 + cos(a) * .7, sin(a) * .7, .3), (sx * 2.4 + cos(a) * 1.0, sin(a) * 1.0, .05), 6); ranke(t, P, .13, .04)
    P = [(sx * (2.42 * cos(a)), -.3 + .06 * sin(a * 7), 2.95 + 2.42 * sin(a)) for a in [pi / 2 * k / 12 for k in range(13)]]; t.rohr([(sx * 2.42, -.33, 1.0), (sx * 2.42, -.33, 2.0)] + P, .035, 'kristall', 5); t.rohr([(sx * 2.42, .33, 1.0), (sx * 2.42, .33, 2.0)] + [(x, -y, z) for x, y, z in P], .035, 'kristall', 5)
    stein(t, sx * 3.05, -.35, .15, .3, 1.05); t.rohr([(sx * 3.05 - .08, -.66, .5), (sx * 3.05 + .08, -.66, .7), (sx * 3.05 - .08, -.66, .88)], .03, 'kristall', 4); pilz(t, sx * 2.75, -.75, .15, .3, .2, .15 * sx, 0, 'hut', 10, 4); pilz(t, sx * 3.1, .55, .1, .45, .28, .1 * sx, 1, 'hut', 10, 5)
for i in range(120):
    a = pi * (.12 + .76 * rr.random()); r = 2.7 + rr.uniform(0, .3); y = rr.uniform(-.35, .35); blatt(t, (cos(a) * r, y, 2.95 + sin(a) * r), (cos(a) + rr.uniform(-.9, .9), y * 2 + rr.uniform(-.6, .6), sin(a) + rr.uniform(-.7, .5)), rr.uniform(.4, .7), .28, 'laub' if i % 3 else 'laub2', .25, rr.uniform(.7, 1))
for i in range(9): a = pi * (.2 + .6 * i / 8); l = .35 + .4 * ((i * .618) % 1); x, z = cos(a) * 2.2, 2.95 + sin(a) * 2.2; t.rohr([(x, 0, z), (x, .02, z - l)], .012, 'staengel', 4); [blatt(t, (x, .02, z - l), (cos(q * 1.57), sin(q * 1.57), -.9), .16, .1, 'bluete') for q in range(4)]
t.fertig(.65, 1.4)

# ---------- Marktstand unter einem Pilzhut: Baumstumpf-Theke, Fläschchen, Kräuterbündel ----------
t = Teil('stand')
pilz(t, 0, .35, 0, 2.55, 1.95, 0, .3, 'hut', 28, 14)
P = [(cos(a) * 1.45, .35 - sin(a) * 1.35 - .1, 0) for a in [pi * (.08 + .84 * k / 10) for k in range(11)]]
for k in range(10):
    a, b = Vector(P[k]), Vector(P[k + 1]); m = (a + b) / 2; w = math.atan2(b.y - a.y, b.x - a.x); M = Matrix.Translation(m) @ Matrix.Rotation(w, 4, 'Z'); L = (b - a).length; t.kasten(0, 0, 0, L * .97, .1, .86 + .03 * (k % 2), 'holz', .02, M, .8 + .1 * (k % 3)); t.kasten(0, 0, .86, L * 1.12, .5, .08, 'holz', .02, M)
    if k in (1, 2, 4, 6, 8, 9): q = M @ Vector((0, -.05, .94)); g = 'glas3' if k % 2 else 'glas2'; t.dreh([(.09, 0), (.13, .05), (.13, .14), (.05, .24), (.05, .32), (.07, .34)], g, 9, Matrix.Translation(q)); t.dreh([(.045, .32), (.045, .39), (.001, .39)], 'holz', 7, Matrix.Translation(q))
    else: q = M @ Vector((0, 0, .94)); pilz(t, q.x, q.y, q.z, .16, .11, .1, 0, 'hut', 8, 3)
for i in range(7):
    a = pi * (1.12 + .76 * i / 6); x, y = cos(a) * 1.5, .35 + sin(a) * 1.5; t.rohr([(x, y, 2.5), (x, y, 2.15)], .012, 'staengel', 4)
    if i % 2: t.dreh([(.02, 2.17), (.1, 2.08), (.11, 1.95), (.02, 1.86)], 'lampe', 8, Matrix.Translation((x, y, 0)))
    else: [blatt(t, (x, y, 2.18), (cos(q * 1.05), sin(q * 1.05), -1.6), .34, .1, 'laub') for q in range(6)]
t.fertig(.7, 1)

# ---------- Forscherglas: Glasglocke auf Wurzelsockel mit wachsender Probe ----------
t = Teil('kuebel')
t.dreh([(.5, 0), (.52, .08), (.4, .16), (.36, .4), (.5, .5), (.52, .58), (.001, .58)], 'holz', 16); t.dreh([(.53, .5), (.55, .54), (.53, .58)], 'gold', 16); t.dreh([(.44, .59), (.3, .66), (.001, .7)], 'moos', 12)
t.dreh([(.46, .58), (.46, 1.05), (.4, 1.25), (.24, 1.4), (.05, 1.45)], 'glocke', 18); t.kugel(0, 0, 1.49, .06, .06, .06, 'gold', 8, 6)
pilz(t, .08, .05, .64, .3, .16, .1, 0, 'leuchthut', 10, 4); pilz(t, -.15, -.1, .62, .18, .1, -.2, 0, 'leuchthut', 8, 3); farn(t, -.05, .1, .62, .32, 5)
for i in range(4): a = i * pi / 2 + .4; ranke(t, bogen((cos(a) * .3, sin(a) * .3, .4), (cos(a) * .5, sin(a) * .5, .3), (cos(a) * .55, sin(a) * .55, .1), (cos(a) * .75, sin(a) * .75, -.05), 5), .07, .03)
t.fertig(.75, .6)

# ---------- Bank aus einem halben Stamm ----------
t = Teil('bank'); v = []; f = []; n = 9
for x in (-1.0, 1.0): v += [(x, .26 * cos(pi * k / (n - 1)), .5 - .24 * sin(pi * k / (n - 1))) for k in range(n)]
t.add(v, [(k, k + 1, n + k + 1, n + k) for k in range(n - 1)], 'rinde', True); t.add(v, [(0, n, 2 * n - 1, n - 1), tuple(range(n)), tuple(range(n, 2 * n))], 'holz')
for x in (-.7, .7): ranke(t, bogen((x, -.1, .4), (x, -.3, .3), (x * 1.1, -.3, .1), (x * 1.15, -.35, -.05), 5), .08, .05); ranke(t, bogen((x, .1, .4), (x, .3, .3), (x * 1.1, .3, .1), (x * 1.15, .35, -.05), 5), .08, .05); ranke(t, bogen((x, .2, .4), (x, .35, .6), (x * 1.05, .3, .8), (x * .9, .34, 1.05), 6), .06, .04)
ranke(t, bogen((-1.05, .33, .95), (-.4, .4, 1.15), (.4, .3, .9), (1.05, .33, 1.1), 9), .07, .06); [blatt(t, (x, .33, 1.02), (rr.uniform(-1, 1), rr.uniform(-.5, .5), .8), .26, .14) for x in (-.9, -.5, .1, .6, .95)]
pilz(t, 1.05, -.1, 0, .22, .14, .1, 0, 'hut', 9, 3); t.fertig(.7, .8)

# ---------- Blattbanner: junger Baum mit zwei Riesenblättern und Runenadern ----------
t = Teil('banner'); P = bogen((0, 0, -.05), (.1, .05, 1.6), (-.15, 0, 3), (.05, 0, 4.1), 12); ranke(t, P, .1, .04, 'staengel', 8, .08)
def fahne(x0, z0, sg):
    n = 9; v = []; f = []; M = []
    for k in range(n + 1): u = k / n; w = .52 * sin(pi * min(1, u * .92 + .06)) ** .7; z = z0 + .25 * sin(u * 2.2) - 2.1 * u ** 1.25; x = x0 + sg * (.25 + .55 * sin(u * pi * .55)); y = -.1 * sin(u * 5); v += [(x - w, y + .1 * w, z), (x, y - .04, z), (x + w, y + .1 * w, z)]; M.append((x, y - .07, z))
    for k in range(n): f += [(3 * k, 3 * k + 1, 3 * k + 4, 3 * k + 3), (3 * k + 1, 3 * k + 2, 3 * k + 5, 3 * k + 4)]
    t.add(v, f, 'laub2' if sg > 0 else 'laub', True); t.rohr(M, .022, 'kristall', 4)
    for k in range(2, n - 1, 1): x, y, z = M[k]; [t.rohr([(x, y, z), (x + s * .3 * sin(pi * k / n), y + .02, z + .16)], .012, 'kristall', 3) for s in (-1, 1)]
fahne(0, 3.75, 1); fahne(0, 3.3, -1)
for i in range(6): a = i * 1.05; blatt(t, (.05, 0, 4.05), (cos(a), sin(a), .7), .5, .24, 'laub'); ranke(t, bogen((0, 0, .25), (cos(a) * .15, sin(a) * .15, .2), (cos(a) * .3, sin(a) * .3, .1), (cos(a) * .5, sin(a) * .5, -.05), 4), .06, .02)
t.kugel(.05, 0, 4.25, .09, .09, .13, 'leucht', 8, 6); t.fertig(.75, 1)

# ---------- Wegweiser aus Ästen ----------
t = Teil('wegweiser'); ranke(t, bogen((0, 0, -.05), (.1, 0, .9), (-.1, 0, 1.7), (.05, 0, 2.6), 9), .11, .05); ranke(t, bogen((0, 0, 1.9), (-.2, 0, 2.2), (-.3, .1, 2.3), (-.5, .1, 2.7), 5), .05, .02)
for z, sg, l, w in ((1.8, 1, 1.1, .06), (1.3, -1, .95, -.08)):
    M = Matrix.Translation((0, -.12, z)) @ Matrix.Rotation(w, 4, 'Y'); o = [(-.2 * sg, -.16), (l * sg, -.18), ((l + .2) * sg, 0), (l * sg, .17), (-.25 * sg, .15)]; t.add([(x, y, q) for y in (-.03, .04) for x, q in o], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)] + [(k, (k + 1) % 5, 5 + (k + 1) % 5, 5 + k) for k in range(5)], 'holz', False, M); t.rohr([tuple(M @ Vector((sg * .1, -.05, 0))), tuple(M @ Vector((sg * l * .8, -.05, .01)))], .018, 'kristall', 4)
for i in range(5): blatt(t, (-.5, .1, 2.65) if i < 3 else (.05, 0, 2.55), (cos(i * 2.1), sin(i * 2.1), .5), .3, .16)
pilz(t, .2, -.1, 0, .25, .16, .1, 0, 'hut', 9, 4); t.fertig(.75, 1)

# ---------- Pilz (Höhe 2, Hut 1,2) und Pilzgruppe für den Wald ----------
t = Teil('pilz'); pilz(t, 0, 0, 0, 1.7, 1.15, .05, 0, 'hut', 12, 6); pilz(t, .8, -.45, 0, .7, .45, .16, 1, 'hut', 8, 3); t.fertig(.7, 1)

# ---------- Erinnerungsbaum (Wahrzeichen, Sockel Radius 4,6, Höhe 11) und Rätselaltar (Kristall schwebt bei 3,5) ----------
t = Teil('wahrzeichen')
t.dreh([(4.7, -.4), (4.6, .15), (4.1, .3), (.001, .34)], 'moos', 30)
for i in range(9): a = i * 2 * pi / 9; stein(t, cos(a) * 3.9, sin(a) * 3.9, .15, .4, .9 + .5 * (i % 3)); t.rohr([(cos(a) * 3.48 - sin(a) * .1, sin(a) * 3.48 + cos(a) * .1, .55), (cos(a) * 3.46, sin(a) * 3.46, .75), (cos(a) * 3.48 + sin(a) * .1, sin(a) * 3.48 - cos(a) * .1, .95)], .035, 'kristall', 4)
for q in range(7):
    o = q * .9; P = [(cos(o + u * 3.4) * (.62 * (1 - .5 * u) + 1.9 * max(0, 1 - u * 4.5) ** 2), sin(o + u * 3.4) * (.62 * (1 - .5 * u) + 1.9 * max(0, 1 - u * 4.5) ** 2), .1 + 6.4 * u) for u in [k / 16 for k in range(17)]]; ranke(t, P, .55, .26, 'rinde', 8, .1, .78 + .05 * q)
def aeste(n, z0, L0, blaetter):
    for i in range(n):
        a = i * 2.4; l = L0 * (.6 + .5 * ((i * .618) % 1)); h = z0 + .22 * i; P = bogen((cos(a) * .2, sin(a) * .2, h - .8), (cos(a) * .9, sin(a) * .9, h + .4), (cos(a) * l * .7, sin(a) * l * .7, h + 1.0), (cos(a) * l, sin(a) * l, h + .7), 7); ranke(t, P, .22, .05, 'rinde', 6)
        for k in range(blaetter):
            u = rr.random(); e = Vector((rr.gauss(0, 1), rr.gauss(0, 1), rr.gauss(0, .7))).normalized(); p = Vector(P[-1]) * (.45 + .55 * u) + Vector(P[4]) * (.55 - .55 * u) + e * rr.uniform(.5, 1.15); blatt(t, p, e + Vector((0, 0, -.25)), rr.uniform(.5, .8), .38, ('laub', 'glimmlaub', 'laub2')[k % 3], .3, .75 + .25 * rr.random())
        if i % 2 == 0: x, y, z = P[-1]; t.rohr([(x, y, z), (x, y, z - 1.1)], .015, 'staengel', 4); t.dreh([(.02, z - 1.05), (.16, z - 1.3), (.15, z - 1.5), (.01, z - 1.65)], 'leucht', 8, Matrix.Translation((x, y, 0)))
aeste(13, 6.3, 3.4, 44)
for i in range(5): a = i * 1.257 + .4; pilz(t, cos(a) * 2.5, sin(a) * 2.5, .25, .5 + .15 * (i % 3), .34, .1, a, 'leuchthut', 10, 4); farn(t, cos(a + .6) * 2.9, sin(a + .6) * 2.9, .25, .7, 5)
t.fertig(.7, 2)
t = Teil('altar'); t.dreh([(2.0, -.3), (1.95, .2), (1.6, .34), (.001, .4)], 'moos', 22)
stein(t, 0, 0, .1, 1.15, .75)
for q in range(6):
    o = q * pi / 3; P = [(cos(o + u * 2.4) * (.95 - 1.5 * u + 1.35 * u * u), sin(o + u * 2.4) * (.95 - 1.5 * u + 1.35 * u * u), .2 + 2.75 * u) for u in [k / 12 for k in range(13)]]; ranke(t, P, .2, .05, 'rinde', 7); blatt(t, P[-1], (cos(o + 2.4), sin(o + 2.4), .5), .4, .24, 'laub'); blatt(t, P[9], (cos(o + 1), sin(o + 1), .3), .35, .2, 'laub2')
t.dreh([(.12, 2.1), (.4, 2.35), (.52, 2.6), (.46, 2.6), (.001, 2.4)], 'stein', 14)
for i in range(6): a = i * pi / 3 + .3; pilz(t, cos(a) * 1.55, sin(a) * 1.55, .25, .28 + .1 * (i % 2), .18, .1, a, 'leuchthut', 9, 3)
t.fertig(.7, 1)

# ---------- Leuchtpilz zum Zerschlagen und Sprungblüte (Radius 1,4) ----------
t = Teil('zerbrich'); pilz(t, 0, 0, 0, .55, .5, .06, 0, 'rosahut', 13, 6); pilz(t, .42, .2, 0, .28, .2, .2, .4, 'rosahut', 9, 3); pilz(t, -.3, .32, 0, .18, .14, -.2, 2, 'rosahut', 8, 2); t.fertig(.8, .6)
t = Teil('sprung')
for k, (n, r, l, z, m) in enumerate(((9, .35, 1.25, .1, 'laub'), (8, .3, 1.15, .18, 'bluete'), (6, .2, .8, .28, 'blueteinnen'))):
    for i in range(n): a = 2 * pi * i / n + k * .35; blatt(t, (cos(a) * r, sin(a) * r, z), (cos(a), sin(a), .12 + .16 * k), l, .75 - .12 * k, m, .3)
t.dreh([(.5, .05), (.46, .3), (.36, .42), (.001, .46)], 'lampe', 14)
for i in range(12): a = i * pi / 6; t.rohr([(cos(a) * .3, sin(a) * .3, .4), (cos(a) * .45, sin(a) * .45, .7)], .018, 'staengel', 4); t.kugel(cos(a) * .46, sin(a) * .46, .72, .04, .04, .04, 'lampe', 5, 4)
t.fertig(.85, .5)

# ---------- Riesenwurzel im Wald (Spannweite 7) mit Moos, Farnen und Glimmpilzen ----------
t = Teil('deko')
for q in range(4): o = q * 1.57; ranke(t, [(3.5 * cos(a) * (1 + .03 * sin(a * 5 + q)) + .3 * cos(o + a * 3) * cos(a), .45 * sin(o + a * 3), 3.4 * sin(a) + .3 * cos(o + a * 3) * sin(a) - .15) for a in [pi * k / 20 for k in range(21)]], .42 - .05 * q, .24, 'rinde', 8, .14, .8 + .07 * q)
for sg in (-1, 1):
    for q in range(4): a = q * 1.5 + .3; ranke(t, bogen((sg * 3.4, 0, .9), (sg * 3.4 + cos(a) * .6, sin(a) * .6, .8), (sg * 3.4 + cos(a) * 1.2, sin(a) * 1.2, .4), (sg * 3.4 + cos(a) * 1.9, sin(a) * 1.9, -.2), 6), .24, .05)
    farn(t, sg * 2.6, -.7, 0, .9, 7); pilz(t, sg * 2.9, .75, 0, .7, .4, .1, 0, 'leuchthut', 10, 4); pilz(t, sg * 3.9, -.8, 0, .45, .3, .1, 0, 'leuchthut', 9, 3)
for i in range(46): a = pi * (.15 + .7 * rr.random()); y = rr.uniform(-.4, .4); blatt(t, (3.85 * cos(a), y, 3.8 * sin(a) - .1), (cos(a) + rr.uniform(-.9, .9), y + rr.uniform(-.6, .6), rr.uniform(-.8, .6)), rr.uniform(.4, .75), .3, 'laub' if i % 3 else 'laub2')
for i in range(8): a = pi * (.22 + .56 * i / 7); l = .5 + .9 * ((i * .618) % 1); x, z = 3.0 * cos(a), 2.9 * sin(a); t.rohr([(x, 0, z), (x, .05, z - l)], .02, 'staengel', 4); t.kugel(x, .05, z - l - .06, .06, .06, .09, 'leucht', 6, 5)
t.fertig(.6, 1.6)

# ---------- Siegeltor: zwei Dornstämme lehnen sich aneinander (x ±6,5, Höhe 10) ----------
t = Teil('siegel')
for sg in (-1, 1):
    for q in range(5):
        P = [(sg * (6.6 + 1.3 * sin(u * 2.6) - 5.2 * u ** 2.6 + cos(q * 1.26 + u * 6) * .62 * (1 - u * .8)), sin(q * 1.26 + u * 6) * .62 * (1 - u * .8), -.3 + 11.6 * u - 1.2 * u ** 4) for u in [k / 18 for k in range(19)]]; ranke(t, P, .46, .07, 'rinde', 7, .12, .75 + .06 * q)
        for k in range(3, 17, 3): p = Vector(P[k]); d = (Vector((sg * cos(k + q), sin(k + q), .5))).normalized(); w = d.cross(Vector((0, 0, 1))).normalized() * .11; u = d.cross(w).normalized() * .11; t.add([p + w, p - w, p + u, p + d * .8], [(0, 1, 3), (1, 2, 3), (2, 0, 3)], 'dorn')
    for q in range(6): a = q * 1.05; ranke(t, bogen((sg * 6.6, 0, 1.2), (sg * 6.6 + cos(a), sin(a), 1), (sg * 6.6 + cos(a) * 2, sin(a) * 2, .5), (sg * 6.6 + cos(a) * 3, sin(a) * 3, -.3), 6), .36, .08)
    pilz(t, sg * 5.2, -1.4, 0, .9, .55, -.1 * sg, 0, 'leuchthut', 12, 5); pilz(t, sg * 8.3, -1.2, 0, 1.3, .8, .1 * sg, 0, 'hut', 13, 7)
t.fertig(.6, 2.5)

# ---------- Weltenbaum am Horizont (Höhe rund 170 m): Wurzelanlauf, verzweigte Krone aus Laubwolken, Lichter ----------
t = Teil('landmark')
for q in range(7):
    o = q * .9; P = [(cos(o + u * 2.2) * (8 * (1 - .35 * u) + 26 * max(0, 1 - u * 5) ** 2), sin(o + u * 2.2) * (8 * (1 - .35 * u) + 26 * max(0, 1 - u * 5) ** 2), -10 + 105 * u) for u in [k / 14 for k in range(15)]]; ranke(t, P, 6.5, 4, 'ferne', 8, .08, .8 + .04 * q)
def wolke(x, y, z, r, c):
    v = []; f = []; n, k = 13, 7; ph = rr.uniform(0, 6)
    for i in range(k + 1):
        th = pi * i / k
        for j in range(n): a = 2 * pi * j / n; g = 1 + .13 * sin(3 * a + ph + th * 2) + .1 * sin(5 * a - ph) * sin(th * 3); v.append((x + r * g * sin(th) * cos(a), y + r * g * sin(th) * sin(a), z + r * .55 * g * cos(th) * (1 if th < pi / 2 else .55)))
    for i in range(k):
        for j in range(n): q = (j + 1) % n; f.append((i * n + j, (i + 1) * n + j, (i + 1) * n + q, i * n + q))
    t.add(v, f, 'fernlaub', True, None, c)
for i in range(13):
    a = i * 2.4; l = 26 + 30 * ((i * .618) % 1); h = 84 + 5.2 * i; e = (cos(a) * l, sin(a) * l * .8, h + 22); ranke(t, bogen((cos(a) * 3, sin(a) * 3, h - 22), (cos(a) * 8, sin(a) * 8, h - 4), (cos(a) * l * .6, sin(a) * l * .5, h + 6), e, 7), 3.4, .9, 'ferne', 6)
    for q in range(3): wolke(e[0] + rr.uniform(-11, 11), e[1] + rr.uniform(-8, 8), e[2] + rr.uniform(-5, 8), rr.uniform(13, 20), .62 + .4 * min(1, (e[2] - 100) / 70))
for i in range(46): a = rr.uniform(0, 6.28); l = rr.uniform(8, 58); t.kugel(cos(a) * l, sin(a) * l * .8, rr.uniform(82, 150) - l * .1, .9, .9, 1.1, 'licht', 5, 4)
t.fertig(1, 1)

# ---------- Schwebeinsel (Radius 1): Moosdecke, Wurzelwerk nach unten statt Fels, ein Baum ----------
t = Teil('insel'); N = 24; rand = [1 + .09 * sin(3 * a + 2) + .06 * sin(5 * a) for a in [2 * pi * k / N for k in range(N)]]
def decke(PR, m, gl):
    v = []; f = []
    for j, (r, z) in enumerate(PR): v += [(r * rand[k] * cos(2 * pi * k / N), r * rand[k] * sin(2 * pi * k / N), z + (.03 * sin(k * 2.1 + j) if 0 < j < len(PR) - 1 else 0)) for k in range(N)]
    for j in range(len(PR) - 1): f += [(j * N + k, (j + 1) * N + k, (j + 1) * N + (k + 1) % N, j * N + (k + 1) % N) for k in range(N)]
    t.add(v, f, m, gl)
decke([(1.0, 0), (1.03, -.08), (.86, -.2), (.6, -.36), (.3, -.5), (.02, -.56)], 'inselfels', False); decke([(.001, .13), (.4, .12), (.75, .08), (.97, .03), (1.06, -.05), (1.03, -.13)], 'moos', True)
for i in range(16): a = i * 2.4; r = .2 + .65 * ((i * .618) % 1); l = (1.25 - r) * rr.uniform(.8, 1.2); ranke(t, bogen((cos(a) * r, sin(a) * r, -.05), (cos(a) * r * 1.05, sin(a) * r * 1.05, -.4), (cos(a + .4) * r * .7, sin(a + .4) * r * .7, -.3 - l * .5), (cos(a + .9) * r * .35, sin(a + .9) * r * .35, -.35 - l), 7), .055, .01, 'rinde', 5)
ranke(t, bogen((-.4, .3, .05), (-.42, .32, .25), (-.36, .28, .35), (-.38, .3, .55), 6), .05, .025)
for i in range(110): a, b = rr.uniform(0, 6.28), rr.uniform(-.5, 1.4); q = Vector((cos(a) * cos(b), sin(a) * cos(b), .7 * sin(b))) * .27; blatt(t, Vector((-.38, .3, .62)) + q, q + Vector((0, 0, .02)), .15, .1, 'laub' if i % 3 else 'laub2')
pilz(t, .55, -.45, .07, .2, .14, .1, 0, 'hut', 9, 4); pilz(t, -.65, -.5, .06, .12, .09, 0, 0, 'leuchthut', 8, 3)
t.fertig(1, 1)
schreiben(ZIEL)
