"""Bausatz für Ignara (die Schmiede im Feuerberg): Basaltsäulen, Obsidian, Drachenknochen, geschmiedetes Eisen und fließende Lava.
   python3 tools/zotik-welten/ignara.py [ziel.glb]   (pip install bpy)   Materialien: siehe weltkit.js, Tabelle ignara."""
from bausatz import *
klein_ab(.31); rr = random.Random(83); RX = Matrix.Rotation(pi / 2, 4, 'X'); T3 = lambda x, y, z: Matrix.Translation((x, y, z)); RZ = lambda a: Matrix.Rotation(a, 4, 'Z'); KX = lambda a: Matrix.Rotation(a, 4, 'X'); KY = lambda a: Matrix.Rotation(a, 4, 'Y')
def basalt(t, x, y, z, r, h, kipp=0.0, a=0.0, glut=False, m='basalt'):
    """Sechseckige Säule, oben leicht gewölbt; glut = glühende Fuge"""
    N = T3(x, y, z) @ RZ(a) @ KY(kipp); t.dreh([(r, 0), (r * .97, h - r * .12), (r * .8, h), (.001, h + r * .04)], m, 6, N, False)
    if glut: u = h * rr.uniform(.35, .75); t.dreh([(r * 1.0, u), (r * 1.015, u + r * .1), (r * 1.0, u + r * .2)], 'glut', 6, N, False)
def feld(t, x, y, z, R, r, hf, n, glut=.2):
    """Säulengruppe; hf(d) = Höhe je Abstand"""
    k = 0
    for i in range(-6, 7):
        for j in range(-6, 7):
            px, py = r * 1.76 * (i + j / 2), r * 1.52 * j; d = (px * px + py * py) ** .5
            if d < R and k < n: k += 1; basalt(t, x + px, y + py, z, r, max(.1, hf(d) * rr.uniform(.72, 1.15)), 0, 0, rr.random() < glut)
def obsidian(t, x, y, z, r, h, kipp=0.0, a=0.0): t.dreh([(r * .8, -.1), (r, h * .3), (r * .55, h * .8), (.001, h)], 'obsidian', 5, T3(x, y, z) @ RZ(a) @ KY(kipp), False)
def flamme(t, x, y, z, s):
    """Drei gebogene Zungen um einen hellen Kern"""
    for k, (a, h, r) in enumerate(((.4, 1.15, .17), (2.6, .85, .14), (4.5, .7, .13))): c, q = cos(a) * .1 * s, sin(a) * .1 * s; t.rohr([(x + c, y + q, z), (x + c * 1.7, y + q * 1.7, z + .25 * h * s), (x + c * .6, y + q * .6, z + .55 * h * s), (x + c * 1.5, y + q * 1.5, z + .8 * h * s), (x + c * .9, y + q * .9, z + h * s)], [r * .8 * s, r * 1.15 * s, r * .8 * s, r * .4 * s, .005], 'flamme', 6)
    t.dreh([(.001, 0), (.15 * s, .12 * s), (.12 * s, .3 * s), (.001, .6 * s)], 'glut', 6, T3(x, y, z))
def kette(t, P, r, m='eisen', d=None):
    """Kettenglieder entlang einer Linie"""
    P = [Vector(p) for p in P]; L = sum((b - a).length for a, b in zip(P, P[1:])); n = max(2, int(L / (r * 3.1))); s = 0; i = 0
    for k in range(n):
        z = L * (k + .5) / n
        while i < len(P) - 2 and s + (P[i + 1] - P[i]).length < z: s += (P[i + 1] - P[i]).length; i += 1
        e = (P[i + 1] - P[i]).normalized(); q = P[i] + e * (z - s); M = T3(*q) @ e.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ RZ(pi / 2 * (k % 2)); t.rohr([tuple(M @ Vector((cos(a) * r, 0, sin(a) * r * 1.9))) for a in [2 * pi * j / 8 for j in range(9)]], d or r * .34, m, 4)
def lava(t, P, r, m='lava'): t.rohr(P, r, m, 6)
def feuerkorb(t, x, y, z, s):
    t.dreh([(.12 * s, 0), (.32 * s, .1 * s), (.38 * s, .3 * s)], 'eisen', 8, T3(x, y, z)); [t.rohr([(x + cos(a) * .36 * s, y + sin(a) * .36 * s, z + .1 * s), (x + cos(a) * .42 * s, y + sin(a) * .42 * s, z + .4 * s), (x + cos(a) * .36 * s, y + sin(a) * .36 * s, z + .58 * s)], .028 * s, 'eisen', 4) for a in [k * pi / 4 for k in range(8)]]; t.dreh([(.34 * s, .26 * s), (.001, .34 * s)], 'glut', 8, T3(x, y, z)); flamme(t, x, y, z + .25 * s, .9 * s)
def schaedel(t, M, s):
    """Drachenschädel, blickt nach -y, Breite etwa 1,6 s"""
    N = M @ Matrix.Scale(s, 4); p = lambda *q: tuple(N @ Vector(q))
    R = [(.55, .5, .62, .3), (.62, .1, .66, .28), (.5, -.35, .55, .16), (.32, -.8, .4, .1), (.27, -1.2, .34, .1), (.12, -1.38, .22, .12)]; v = []   # Breite, y, Oberkante, Unterkante
    for w, y, o, u in R: v += [(-w, y, u + (o - u) * .4), (-w * .55, y, o), (w * .55, y, o), (w, y, u + (o - u) * .4), (w * .7, y, u), (-w * .7, y, u)]
    k = 6; t.add(v, [(i * k + j, (i + 1) * k + j, (i + 1) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(len(R) - 1) for j in range(k)] + [tuple(range(k)), tuple(range(len(v) - 1, len(v) - k - 1, -1))], 'knochen', False, N)
    t.add([(-.5, .4, .1), (.5, .4, .1), (.24, -1.1, -.12), (-.24, -1.1, -.12), (-.5, .4, -.08), (.5, .4, -.08), (.2, -1.15, -.24), (-.2, -1.15, -.24)], [(0, 1, 2, 3), (4, 7, 6, 5), (0, 3, 7, 4), (1, 5, 6, 2), (3, 2, 6, 7), (0, 4, 5, 1)], 'knochen', False, N, .85)
    for sx in (-1, 1):
        t.kugel(*p(sx * .42, -.2, .48), .15 * s, .12 * s, .1 * s, 'flamme', 8, 5); t.rohr([p(sx * .62, .05, .62), p(sx * .38, -.4, .66)], [.1 * s, .05 * s], 'knochen', 5)
        for (a, b, c), r in (((.45, .5, .55), .15), ((.6, .35, .35), .1)): t.rohr([p(sx * q[0], q[1], q[2]) for q in bogen((a, b, c), (a + .5, b + .3, c + .2), (a + .75, b + .75, c + .65), (a + .45, b + .85, c + 1.15), 7)], [r * s * (1 - (i / 7) ** 1.4 * .92) for i in range(8)], 'horn', 6)
        for i in range(6): y = -.45 - .15 * i; w = .47 - .035 * i; t.dreh([(.045 * s, 0), (.001, -.2 * s - .1 * s * (i == 4))], 'zahn', 4, N @ T3(sx * w * .8, y, .14), False); i < 5 and t.dreh([(.04 * s, 0), (.001, .16 * s)], 'zahn', 4, N @ T3(sx * (w * .8 - .03), y + .06, -.06), False)
def flammenwappen(t, M, s, m='gold'):
    for k, (x, h, b) in enumerate(((0, 1, .2), (-.24, .66, .15), (.24, .66, .15))): flaeche(t, [(x - b, .12), (x - b * 1.1, h * .35), (x - b * .35, h * .62), (x + b * .15 * (1 if k != 1 else -1), h), (x + b * .5, h * .58), (x + b * 1.1, h * .32), (x + b, .12), (x, 0)], .05, m, M @ Matrix.Scale(s, 4))
def schwert(t, M, s, klinge=6.2):
    """Kolossales Schwert, Spitze unten im Ursprung, Griff oben"""
    N = M @ Matrix.Scale(s, 4); L = klinge; v = []; Q = [(.05, 0), (.62, .9), (.55, L * .55), (.7, L)]
    for w, z in Q: v += [(-w, 0, z), (0, -.17, z), (w, 0, z), (0, .17, z)]
    t.add(v, [(4 * i + j, 4 * i + (j + 1) % 4, 4 * i + 4 + (j + 1) % 4, 4 * i + 4 + j) for i in range(3) for j in range(4)], 'stahl', False, N); [t.kasten(0, sy * .15, 1.3, .13, .07, L - 1.6, 'glut', .01, N) for sy in (-1, 1)]
    t.add([(-1.5, 0, L + .35), (-1.1, -.16, L), (1.1, -.16, L), (1.5, 0, L + .35), (.5, -.2, L + .35), (-.5, -.2, L + .35), (-1.1, .16, L), (1.1, .16, L), (.5, .2, L + .35), (-.5, .2, L + .35)], [(0, 1, 5), (1, 2, 4, 5), (2, 3, 4), (0, 9, 6), (6, 9, 8, 7), (7, 8, 3), (0, 5, 9), (3, 8, 4), (5, 4, 8, 9), (1, 6, 7, 2), (0, 6, 1), (2, 7, 3)], 'gold', False, N); t.dreh([(.17, L + .3), (.14, L + 1.8), (.3, L + 1.9), (.34, L + 2.15), (.2, L + 2.4), (.001, L + 2.45)], 'eisen', 8, N); [t.dreh([(.17, L + z), (.2, L + z + .06), (.17, L + z + .12)], 'gold', 8, N) for z in (.5, .85, 1.2, 1.55)]; t.kristall(*(N @ Vector((0, -.28, L + .02))), .17 * s, .4 * s, 'glut')
def amboss(t, M, s, m='eisen'):
    N = M @ Matrix.Scale(s, 4); t.dreh([(.62, 0), (.6, .14), (.32, .32), (.3, .52), (.5, .68)], m, 4, N @ Matrix.Scale(.8, 4, (0, 1, 0)), False, pi / 4); t.kasten(.02, 0, .66, 1.05, .46, .26, m, .03, N); t.add([(-.5, -.2, .9), (-.5, .2, .9), (-.5, .16, .7), (-.5, -.16, .7), (-1.05, 0, .88)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], m, False, N)

# ---------- Lavakessel: Kranz aus Basaltsäulen, Kegel mit Lavaströmen ----------
t = Teil('brunnen'); t.dreh([(2.5, .0), (2.5, .62), (.001, .64)], 'lava', 18, None, False); t.dreh([(3.2, -.2), (3.15, .1), (2.6, .15)], 'basalt', 18, None, False)
for k in range(20): a = k * pi / 10; h = (.75, .95, .82, 1.1, .7)[k % 5]; basalt(t, cos(a) * 2.72, sin(a) * 2.72, -.05, .43, h, 0, a, k % 4 == 1)
t.dreh([(1.5, .55), (1.05, 1.0), (.75, 1.6), (.5, 2.3), (.58, 2.5), (.42, 2.45), (.36, 2.3)], 'basalt', 9, None, False); t.dreh([(.42, 2.4), (.001, 2.48)], 'lava', 9)
for k in range(5): a = k * 2 * pi / 5 + .3; lava(t, [(cos(a + .12 * sin(i * 2)) * r, sin(a + .12 * sin(i * 2)) * r, z) for i, (r, z) in enumerate(((.42, 2.46), (.56, 2.4), (.66, 1.95), (.84, 1.5), (1.05, 1.08), (1.5, .62)))], [.1, .11, .1, .12, .14, .2]); obsidian(t, cos(a + .6) * 1.35, sin(a + .6) * 1.35, .5, .16, 1.0 + .2 * (k % 2), .3, a + .6)
flamme(t, 0, 0, 2.38, .75)
for k in range(4): a = k * pi / 2 + pi / 4; schaedel(t, RZ(a + pi / 2) @ T3(0, -2.75, .95), .42)
t.fertig(.7, .9)

# ---------- Feuerkorb am Drachenhaken (Lampe bei x .66, z 2) ----------
t = Teil('laterne'); feld(t, 0, 0, -.1, .34, .16, lambda d: .42 - .6 * d, 7, .3); t.dreh([(.09, .2), (.06, .5), (.05, 2.5)], 'eisen', 6); [t.dreh([(.06, z), (.1, z + .05), (.06, z + .1)], 'gold', 6) for z in (.6, 1.6, 2.3)]; t.rohr(bogen((0, 0, 2.45), (0, 0, 3.0), (.6, 0, 3.1), (.66, 0, 2.7), 10), [.05, .05, .05, .048, .046, .044, .04, .036, .03, .024, .018], 'eisen', 6); [t.dreh([(.03, 0), (.001, .28)], 'eisen', 4, T3(x, 0, z) @ KY(w), False) for x, z, w in ((.02, 2.75, -.7), (.17, 2.9, -.25), (.38, 2.98, .2))]
kette(t, [(.66, 0, 2.72), (.66, 0, 2.38)], .035); [t.rohr([(.66, 0, 2.4), (.66 + cos(a) * .25, sin(a) * .25, 2.1)], .014, 'eisen', 4) for a in [k * pi / 2 for k in range(4)]]; feuerkorb(t, .66, 0, 1.76, .66); t.fertig(.8, 1)

# ---------- Drachentor: Eisenring mit Lavafuge, Krallen aus Basalt, Schädel darüber ----------
t = Teil('tor'); feld(t, 0, 0, -.35, 3.55, .5, lambda d: .55, 60, .12); n = 32; v = []; QR = [(2.04, -.28), (2.2, -.4), (2.32, -.4), (2.56, -.3), (2.62, 0), (2.56, .3), (2.32, .4), (2.2, .4), (2.04, .28)]
for i in range(n): a = 2 * pi * i / n; v += [(cos(a) * r, y, 2.95 + sin(a) * r) for r, y in QR]
k = len(QR); [t.add(v, [(i * k + j, i * k + (j + 1) % k, ((i + 1) % n) * k + (j + 1) % k, ((i + 1) % n) * k + j) for i in range(n) for j in range(k) if (j in (1, 6)) == g], m, False) for g, m in ((False, 'eisen'), (True, 'glut'))]
for i in range(16): a = i * pi / 8 + .2; [t.kugel(cos(a) * 2.45, sy * .37, 2.95 + sin(a) * 2.45, .07, .05, .07, 'gold', 6, 4) for sy in (-1, 1)]
for sx in (-1, 1):
    feld(t, sx * 3.05, 0, -.1, .8, .3, lambda d: 2.6 - 1.7 * d, 9, .3)
    for dx, z0, zz, r in ((3.15, 1.8, 6.0, .4), (3.45, 1.4, 4.8, .3), (3.4, .8, 3.4, .24)): P = bogen((sx * dx, .1, z0), (sx * (dx + 1.0), .1, z0 + (zz - z0) * .5), (sx * (dx + .4), 0, zz), (sx * (dx - 1.0), -.1, zz + .45), 9); t.rohr(P, [r * (1 - (i / 9) ** 1.6 * .94) for i in range(10)], 'horn', 7)
    kette(t, bogen((sx * 2.55, -.3, 4.6), (sx * 2.9, -.6, 3.6), (sx * 3.1, -.6, 3.0), (sx * 3.2, -.5, 2.4), 8), .09); feuerkorb(t, sx * 2.55, -1.25, .15, .9)
schaedel(t, T3(0, -.15, 5.45), 1.25); schaedel(t, T3(0, .15, 5.45) @ RZ(pi), 1.25); t.fertig(.65, 1.2)

# ---------- Waffenschmiede: Dach aus Eisenschuppen, Amboss, Klingen, Esse ----------
t = Teil('stand')
for sx in (-1, 1): [t.kasten(sx * 1.45, sy * .85, 0, .2, .2, 2.4 if sy < 0 else 2.8, 'eisen', .03) for sy in (-1, 1)]; [t.dreh([(.17, 0), (.17, .25), (.12, .3)], 'gold', 4, T3(sx * 1.45, sy * .85, 0), False, pi / 4) for sy in (-1, 1)]; t.rohr(bogen((sx * 1.45, -.95, 2.3), (sx * 1.6, -1.5, 2.3), (sx * 1.75, -1.7, 2.6), (sx * 1.7, -1.6, 3.0), 6), [.12, .11, .1, .08, .06, .035, .01], 'horn', 6)
for r in range(5):   # Schuppen
    y = -1.25 + r * .52; z = 2.28 + r * .15
    for c in range(8 - r % 2): x = -1.72 + .49 * (c + .5 * (r % 2)) ; t.add([(x - .25, y + .55, z + .2), (x + .25, y + .55, z + .2), (x + .25, y + .12, z + .06), (x, y - .1, z), (x - .25, y + .12, z + .06), (x, y + .2, z + .16)], [(0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 4, 5), (4, 0, 5)], 'eisen' if (c + r) % 3 else 'kupfer', False)
t.kasten(0, -.5, 0, 2.7, .7, .75, 'basalt', .04); t.kasten(0, -.52, .75, 2.9, .9, .1, 'eisen', .03); [t.kasten(-1.2 + .48 * k, -.87, .2, .2, .05, .4, 'glut', .01) for k in range(6)]; amboss(t, T3(.75, -.5, .84), .5); t.kasten(-1.1, .82, .5, .06, .06, 1.7, 'eisen', .01)
for k in range(4): x = -1.0 + .42 * k; schwert(t, T3(x, .72, 1.0), .14, 7) if k % 2 == 0 else (t.rohr([(x, .72, .9), (x, .72, 2.3)], .028, 'holz', 5), t.add([(x, .7, 2.35), (x + .3, .7, 2.45), (x + .36, .7, 2.1), (x + .28, .7, 1.8), (x, .7, 1.95)], [(0, 1, 2, 3, 4)], 'stahl'))
for k in range(3): t.dreh([(.001, 0), (.16, .02), (.2, .1), (.1, .12), (.001, .13)], 'gold' if k == 1 else 'stahl', 8, T3(-1.05 + .42 * k, -.55, .85)); t.kasten(-1.05 + .42 * k, -.55, .97, .05, .05, .1, 'glut', .01)
feld(t, 1.95, .1, 0, .5, .2, lambda d: .9 - .7 * d, 7, .5); flamme(t, 1.95, .1, .85, .6); t.fertig(.7, 1)

# ---------- Obsidian und Glutkorb ----------
t = Teil('kuebel'); feld(t, -.2, .1, -.05, .45, .19, lambda d: .7 - .9 * d, 8, .45); [obsidian(t, x, y, 0, r, h, k, a) for x, y, r, h, k, a in ((-.45, -.2, .12, .75, .3, 3.4), (-.05, -.3, .1, .55, .25, 5), (-.15, .15, .15, 1.25, .1, 1))]; t.dreh([(.24, 0), (.28, .3), (.24, .55), (.2, .5)], 'eisen', 9, T3(.42, 0, 0)); t.dreh([(.22, .47), (.001, .56)], 'glut', 8, T3(.42, 0, 0)); t.fertig(.75, .6)
# ---------- Bank: Basaltplatte mit Schuppenpolster ----------
t = Teil('bank'); [feld(t, sx * .68, 0, 0, .3, .15, lambda d: .3, 7, .2) for sx in (-1, 1)]; t.kasten(0, 0, .28, 2.05, .66, .15, 'basalt', .05); t.kugel(0, -.02, .42, .9, .3, .09, 'stoff', 14, 5); [t.rohr(bogen((x, .28, .4), (x * 1.05, .45, .7), (x * 1.1, .38, .95), (x * 1.0, .22, 1.2), 6), [.07, .068, .062, .054, .044, .03, .006], 'horn', 6) for x in (-.9, -.5, .5, .9)]; t.kasten(0, .34, .6, 1.9, .06, .32, 'eisen', .02); flammenwappen(t, T3(0, .29, .56), .42); t.fertig(.8, .7)

# ---------- Kriegsbanner ----------
t = Teil('banner'); feld(t, 0, 0, -.1, .42, .19, lambda d: .5 - .5 * d, 7, .4); t.dreh([(.07, .3), (.05, .6), (.05, 4.4)], 'eisen', 6); t.add([(0, -.05, 5.1), (-.2, 0, 4.5), (0, -.09, 4.42), (.2, 0, 4.5), (0, .09, 4.42)], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1)], 'stahl'); t.kasten(0, 0, 3.92, 1.7, .1, .1, 'eisen', .02); [t.rohr(bogen((sx * .8, 0, 3.97), (sx * 1.2, 0, 3.95), (sx * 1.35, 0, 4.2), (sx * 1.15, 0, 4.6), 6), [.075, .07, .062, .052, .04, .024, .005], 'horn', 6) for sx in (-1, 1)]
o = [(-.72, 3.9), (.72, 3.9), (.7, 2.6), (.62, 2.0), (.45, 2.35), (.3, 1.65), (.12, 2.15), (-.08, 1.45), (-.25, 2.1), (-.42, 1.75), (-.55, 2.3), (-.7, 1.9)]; flaeche(t, o, .03, 'stoff', T3(0, -.1, 0)); flaeche(t, [(-.72, 3.9), (.72, 3.9), (.72, 3.72), (-.72, 3.72)], .05, 'gold', T3(0, -.1, 0)); flammenwappen(t, T3(0, -.14, 2.45), 1.05); [t.kasten(sx * .6, -.125, 2.5, .05, .02, 1.2, 'gold', .003) for sx in (-1, 1)]; schaedel(t, T3(0, -.1, 4.0), .3); t.fertig(.85, 1)
# ---------- Wegweiser: Schwertklingen am Basaltpfeiler ----------
t = Teil('wegweiser'); basalt(t, 0, 0, -.05, .2, 2.35, 0, 0, True); basalt(t, .22, .1, -.05, .16, .8); basalt(t, -.18, .14, -.05, .15, .5)
for z, sg, l in ((1.95, 1, 1.15), (1.45, -1, 1.0)): flaeche(t, [(-sg * .1, z - .1), (sg * l * .8, z - .13), (sg * (l + .15), z), (sg * l * .8, z + .13), (-sg * .1, z + .1)], .06, 'stahl', T3(0, -.22, 0)); t.kasten(sg * .5, -.26, z - .025, .75, .02, .05, 'glut', .004); t.kasten(-sg * .02, -.22, z - .2, .07, .12, .4, 'gold', .01); t.rohr([(-sg * .04, -.22, z), (-sg * .32, -.22, z)], .04, 'eisen', 6)
feuerkorb(t, 0, 0, 2.3, .5); t.fertig(.8, 1)

# ---------- Magmabrocken zum Zerschlagen, Dampfspalt zum Springen (Radius 1,4) ----------
t = Teil('zerbrich'); n = 7; v = [(.46 * cos(2 * pi * k / n) * r * (1 + .12 * sin(k * 2.3 + j)), .46 * sin(2 * pi * k / n) * r * (1 + .12 * sin(k * 2.3 + j)), z) for j, (r, z) in enumerate(((.75, 0), (1.05, .28), (.95, .6), (.5, .86))) for k in range(n)] + [(0, 0, .92)]; t.add(v, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(3) for k in range(n) if (j * 3 + k) % 4] + [(3 * n + k, 3 * n + (k + 1) % n, 4 * n) for k in range(n)], 'basalt'); t.dreh([(.32, .02), (.44, .3), (.4, .6), (.2, .82)], 'glut', 9); t.fertig(.8, .6)
t = Teil('sprung'); [basalt(t, cos(k * pi / 9) * 1.4, sin(k * pi / 9) * 1.4, -.15, .25, .3 + .08 * (k % 3), 0, k * pi / 9) for k in range(18)]; t.dreh([(1.25, .06), (.001, .07)], 'lava', 18); [t.kasten(-1.0 + k * .33, 0, .12, .09, 2 * (max(.02, 1.45 - (-1.0 + k * .33) ** 2)) ** .5, .08, 'eisen', .01) for k in range(7)]; [t.kasten(0, y, .15, 2.35, .09, .07, 'eisen', .01) for y in (-.5, .5)]; t.dreh([(.42, .2), (.36, .27), (.001, .27)], 'gold', 6, None, False); t.fertig(.85, .4)

# ---------- Basaltfelsen mit Lavafall und Drachengerippe (Sockel Radius 2,6, Höhe 12) ----------
t = Teil('deko'); feld(t, .2, .5, -.5, 2.3, .46, lambda d: 9.5 - 3.4 * d, 26, .15); feld(t, 0, -1.4, -.5, 1.9, .42, lambda d: 1.6 - .5 * d, 14, .3)
lava(t, [(-.5, -1.0, 7.4), (-.55, -1.35, 7.3), (-.6, -1.5, 5.5), (-.5, -1.65, 3.2), (-.55, -1.8, 1.6), (-.7, -2.5, .9), (-.9, -2.9, .1)], [.35, .36, .3, .28, .34, .42, .5]); lava(t, [(.9, -.9, 6.0), (.95, -1.25, 5.8), (1.0, -1.4, 3.5), (1.05, -1.6, 1.3)], [.2, .22, .18, .25])
P = bogen((2.6, -1.6, .4), (3.2, .2, 2.0), (2.6, 1.9, 4.0), (.8, 1.5, 8.8), 16); t.rohr(P, [.2 - .006 * i for i in range(17)], 'knochen', 6); [[t.rohr(bogen(P[i], tuple(Vector(P[i]) + Vector((sg * .7, -.3, .5))), tuple(Vector(P[i]) + Vector((sg * 1.1, -.7, -.1))), tuple(Vector(P[i]) + Vector((sg * .7, -1.1, -.6))), 5), [.09, .085, .075, .06, .04, .012], 'knochen', 5) for sg in (-1, 1)] for i in range(2, 13, 2)]; schaedel(t, T3(.6, .4, 9.2), 1.35); t.fertig(.6, 2)

# ---------- Siegel der Schmiedekönige (x ±6,8, Höhe 10): zwei Riesenschwerter im Fels, Ketten zur Sonnenesse ----------
t = Teil('siegel')
for sg in (-1, 1):
    x = sg * 6.8; feld(t, x, 0, -.5, 2.3, .5, lambda d: 2.8 - .8 * d, 20, .35); schwert(t, T3(x, 0, 1.2) @ KY(sg * .06), 1.12, 6.0); [obsidian(t, x + cos(a) * 2.1, sin(a) * 2.0, -.2, .35, 2.0 + .6 * (k % 2), .35, a) for k, a in enumerate((-2.2, -1.0, .8, 2.4))]
    for z0, y in ((8.2, -.25), (7.0, .25)): kette(t, bogen((x - sg * .3, y, z0), (sg * 5, y, z0 - 1.0), (sg * 3, y, z0 + .4), (sg * 1.45, 0, 9.5), 12), .2)
    [feuerkorb(t, x + dx, -2.6, 0, 1.3) for dx in (-1.1, 1.1)]
t.dreh([(1.35, -.3), (1.6, -.22), (1.6, .22), (1.35, .3)], 'eisen', 10, T3(0, 0, 9.8) @ RX, False); t.dreh([(1.36, -.16), (.001, -.3)], 'glut', 10, T3(0, 0, 9.8) @ RX); t.dreh([(1.36, .16), (.001, .3)], 'glut', 10, T3(0, 0, 9.8) @ RX); [flammenwappen(t, T3(0, sy * .36, 9.1) @ (Matrix() if sy < 0 else RZ(pi)), 1.35, 'gold') for sy in (-1, 1)]; [t.dreh([(.2, 0), (.001, .8)], 'horn', 5, T3(0, 0, 9.8) @ KY(a) @ T3(0, 0, 1.55), False) for a in [k * pi / 4 for k in range(8)]]
t.fertig(.65, 2.5)

# ---------- Hochofenturm (Sockel Radius 4,6, Höhe 17) ----------
t = Teil('wahrzeichen'); feld(t, 0, 0, -.5, 4.6, .55, lambda d: 1.6 if d > 3.2 else 2.4, 70, .12); t.dreh([(2.9, 1.2), (2.6, 4.2), (2.0, 7.6), (1.75, 10.8), (2.1, 11.4), (2.1, 12.0), (1.6, 12.2)], 'basalt', 8, None, False, pi / 8)
for z, r in ((4.2, 2.66), (7.6, 2.06), (10.7, 1.83)): t.dreh([(r, z - .25), (r + .16, z - .2), (r + .16, z + .2), (r, z + .25)], 'eisen', 8, None, False, pi / 8); [t.kugel(cos(a) * (r + .1), sin(a) * (r + .1), z, .13, .13, .13, 'gold', 6, 4) for a in [k * pi / 4 for k in range(8)]]
t.dreh([(1.6, 12.1), (1.2, 13.4), (1.05, 15.6), (1.35, 16.0), (1.3, 16.4), (1.0, 16.4), (.9, 15.8)], 'eisen', 8, None, False, pi / 8); t.dreh([(.95, 16.0), (.001, 16.2)], 'lava', 8); flamme(t, 0, 0, 16.0, 2.2)
for k in range(4):
    N = RZ(k * pi / 2); steinbogen(t, .75, 1.15, .3, 2.7, 'eisen', 7, M=N @ T3(0, -2.65, 0)); t.add([(.75 * cos(a), -2.72, 2.7 + .75 * sin(a)) for a in [pi * q / 8 for q in range(9)]] + [(-.75, -2.72, 1.3), (.75, -2.72, 1.3)], [tuple(range(11))], 'glut', False, N); lava(t, [tuple(N @ Vector(q)) for q in ((0, -2.75, 1.5), (0, -3.3, 1.35), (0, -3.6, 1.2), (.1, -4.3, 1.05), (0, -4.9, -.1))], [.4, .4, .38, .36, .4]); [t.kasten(x, -2.62 + .19 * (z - 2.7) , z, .28, .3, .9, 'glut', .02, N) for x, z in ((-.5, 5.3), (.5, 5.3), (0, 8.6))]
    M = N @ RZ(pi / 4); [t.rohr([tuple(M @ Vector(q)) for q in bogen((0, -2.2, 7.8), (0, -4.0, 8.6), (0, -3.8, 11.0), (0, -2.1, 12.6), 8)], [.4 * (1 - (i / 8) ** 1.5 * .94) for i in range(9)], 'horn', 7)]; feuerkorb(t, *(M @ Vector((0, -4.1, 1.05))), 1.3)
    schaedel(t, N @ T3(0, -2.35, 5.9 + .4) @ Matrix.Scale(.8, 4), 1.0)
t.fertig(.65, 2)
# ---------- Ambossaltar (Kristall schwebt bei 3,5) ----------
t = Teil('altar'); feld(t, 0, 0, -.3, 1.95, .36, lambda d: .55 if d > 1.2 else .85, 30, .25); amboss(t, T3(0, 0, .5), 1.7); t.dreh([(.42, 1.98), (.3, 2.04), (.001, 2.06)], 'glut', 8); [t.rohr(bogen((cos(a) * 1.4, sin(a) * 1.4, .4), (cos(a) * 2.3, sin(a) * 2.3, 1.6), (cos(a) * 2.0, sin(a) * 2.0, 3.2), (cos(a) * 1.0, sin(a) * 1.0, 4.2), 9), [.22 * (1 - (i / 9) ** 1.5 * .95) for i in range(10)], 'horn', 7) for a in [pi / 4 + k * pi / 2 for k in range(4)]]; [feuerkorb(t, cos(a) * 1.6, sin(a) * 1.6, .35, .7) for a in [k * pi for k in (.5, 1.5)]]; t.fertig(.7, 1)

# ---------- Schwebeinsel (Radius 1): Basaltscholle mit kleinem Vulkan, tropfender Lava und Ketten ----------
t = Teil('insel')
for i in range(-4, 5):
    for j in range(-4, 5):
        x, y = .17 * 1.76 * (i + j / 2), .17 * 1.52 * j; d = (x * x + y * y) ** .5
        if d < 1.02: h = 1.35 * (1 - d * .75) + rr.uniform(-.12, .16); basalt(t, x, y, .1 - h + rr.uniform(-.03, .05), .17, h, m='inselbasalt')
t.dreh([(.5, .08), (.34, .3), (.2, .55), (.13, .68), (.16, .7), (.1, .66)], 'inselbasalt', 8, T3(.12, .15, 0), False); t.dreh([(.12, .66), (.001, .68)], 'lava', 7, T3(.12, .15, 0)); flamme(t, .12, .15, .64, .3); lava(t, [(.12, .05, .69), (.12, -.02, .66), (.1, -.14, .4), (.14, -.4, .16), (.1, -.85, .14), (.1, -1.0, .06), (.1, -1.03, -.8)], [.05, .05, .055, .08, .09, .08, .02]); lava(t, [(-.02, .2, .66), (-.2, .25, .38), (-.5, .3, .15), (-.92, .38, .13), (-1.0, .4, 0), (-1.02, .41, -.55)], [.04, .05, .07, .08, .06, .015])
[obsidian(t, x, y, .08, .07, h, .2, a) for x, y, h, a in ((-.45, -.35, .5, 3), (-.55, -.2, .35, 3.6), (.65, -.3, .45, 5.5), (.6, .5, .4, .8))]; [kette(t, [(cos(a) * .75, sin(a) * .75, -.2), (cos(a) * .82, sin(a) * .82, -1.1 - .3 * (k % 2))], .035) for k, a in enumerate((.6, 2.3, 4.6))]; t.fertig(1, 1)

# ---------- Horizont: Feuerberg mit Lavaströmen, Schmiedefestung, Riesenschwert (Breite 360 m) ----------
t = Teil('landmark'); n = 26; PR = [(120, -14), (92, 14), (64, 42), (42, 78), (27, 112), (22, 124), (25, 130), (19, 126), (14, 116)]; v = [(r * (1 + .1 * sin(k * 1.9 + j * .6) + .05 * sin(k * 4.3)) * cos(2 * pi * k / n), 70 + .55 * r * (1 + .1 * sin(k * 1.9 + j * .6) + .05 * sin(k * 4.3)) * sin(2 * pi * k / n), z + 5 * sin(k * 2.6) * (3 < j < 8) * .7) for j, (r, z) in enumerate(PR) for k in range(n)]
for j in range(len(PR) - 1): t.add(v[j * n:(j + 2) * n], [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], 'ferne' if j < 5 else 'fern2', False, None, 1.0 - .05 * (j % 2))
t.dreh([(21, 122), (.001, 125)], 'fernlava', 14, T3(0, 70, 0) @ Matrix.Scale(.55, 4, (0, 1, 0)))
for a0, w, s in ((-1.75, 1.9, 1), (-1.2, 1.2, 2), (-2.35, 1.3, 3), (-.6, .9, 4)): P = []; [P.append((r * 1.05 * cos(a0 + (.08 + .03 * i) * sin(i * 1.7 + s)), 70 + .57 * r * 1.05 * sin(a0 + (.08 + .03 * i) * sin(i * 1.7 + s)) - 3, z)) for i, (r, z) in enumerate(((24, 128), (30, 108), (44, 77), (56, 56), (68, 40), (82, 25), (98, 8)))]; t.rohr(P, [w * (.8 + .16 * i) for i in range(7)], 'fernlava', 6)
for k in range(16): u = k / 15; q = 9 + 22 * u; t.kugel(-6 + 95 * u ** 1.5 + rr.uniform(-7, 7), 76, 134 + 48 * u ** .7 + rr.uniform(-5, 5), q * 1.3, q * .6, q * .8, 'rauch', 9, 6)
for x, y, r, h in ((-52, 0, 8, 58), (-66, 4, 7, 44), (-80, 8, 8, 66), (-95, 12, 6, 38), (52, 0, 8, 50), (66, 4, 7, 72), (82, 8, 8, 46), (98, 12, 6, 34)):
    t.dreh([(r * 1.3, -14), (r, h * .7), (r * 1.25, h * .74), (r * 1.25, h * .84), (r * .7, h * .86), (r * .55, h)], 'fern2', 8, T3(x, y, 0), False); [t.dreh([(1.6, 0), (.05, h * .32)], 'fern2', 4, T3(x + cos(a) * r, y + sin(a) * r, h * .82) @ RZ(a) @ KY(.25), False) for a in [k * pi / 3 for k in range(6)]]; [t.kasten(x + r * .5 * sin(k * 2.3), y - r * 1.05, h * (.15 + .16 * k), 1.6, 1.2, 3, 'licht', .1) for k in range(4)]; t.kugel(x, y, h + 2, 2.4, 2, 3.4, 'fernlava', 7, 5)
for sg in (-1, 1): t.kasten(sg * 74, 6, -12, 50, 5, 32, 'fern2', .2); [t.kasten(sg * (52 + 6.4 * k), 6, 20, 3.4, 5.5, 5, 'fern2', .1) for k in range(8)]
schwert(t, T3(132, 0, -6) @ KY(.14), 11, 5.5) if False else None
for sx, h, w in ((-1, 84, 7), (1, 96, 8)): N = T3(sx * 134, 4, -8) @ KY(sx * .12); t.add([(-w, 0, 0), (0, -2, 0), (w, 0, 0), (0, 2, 0), (-w * .8, 0, h * .72), (0, -2, h * .72), (w * .8, 0, h * .72), (0, 2, h * .72)], [(j, (j + 1) % 4, 4 + (j + 1) % 4, 4 + j) for j in range(4)], 'fern2', False, N); t.kasten(0, 0, h * .72, w * 4.2, 5, 5, 'fern2', .3, N); t.kasten(0, 0, h * .76, 3.6, 3.6, h * .24, 'fern2', .3, N); t.kugel(*(N @ Vector((0, 0, h * 1.02))), 4, 4, 4, 'fern2', 8, 6); t.kasten(0, -2, h * .1, 1.6, 1, h * .58, 'fernlava', .1, N)
t.fertig(1, 1)
schreiben(ziel('ignara'))
