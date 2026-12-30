"""Bausatz für Lunaris (Mondstadt) nach Master-Sheet 2.0, Tafel 9 und 11: Mondbrunnen, Laterne, Weltentor, Marktstand, Banner, Bank, Wegweiser, Blumenkübel, Schloss-Silhouette.
   python3 tools/zotik-welten/lunaris.py [ziel.glb]   (pip install bpy)
   Jedes Teil ist ein Knoten mit seinem Namen; die Materialnamen (stein, sims, holz, eisen, gold, stoff, stoff2, glas, wasser, kristall, laub, bluete, ferne, licht)
   ersetzt das Spiel durch seine eigenen Oberflächen (lunaris.js). Vertexfarben tragen Schmutz und Schatten in den Fugen. Maße in Metern, z zeigt nach oben."""
import bpy, sys, math, random
from math import sin, cos, pi
from mathutils import Vector, Matrix
ZIEL = next((a for a in sys.argv[1:] if a.endswith('.glb')), 'zotik-src/public/models/welt/lunaris.glb')
bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(7)
MAT = {}
def mat(n):
    if n not in MAT: MAT[n] = bpy.data.materials.new(n)
    return MAT[n]

class Teil:
    """Sammelt Flächen je Material; ao(z) dunkelt unten ab."""
    def __init__(s, name): s.name, s.v, s.f, s.m, s.sm, s.c = name, [], [], [], [], []
    def add(s, v, f, m, glatt=False, M=None, c=1.0):
        o = len(s.v); s.v += [tuple(M @ Vector(p)) if M else tuple(p) for p in v]; s.c += [c * random.uniform(.94, 1.0)] * len(v)
        for q in f: s.f.append([i + o for i in q]); s.m.append(m); s.sm.append(glatt)
    def dreh(s, prof, m, n=24, M=None, glatt=True, a0=0.0, c=1.0):
        """Drehkörper; harte Kanten durch doppelte Ringe"""
        for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
            v = []; f = []
            for i in range(n):
                a = a0 + 2 * pi * i / n; v += [(r0 * cos(a), r0 * sin(a), z0), (r1 * cos(a), r1 * sin(a), z1)]
            for i in range(n): j = (i + 1) % n; f.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
            s.add(v, f, m, glatt, M, c)
    def kasten(s, x, y, z, sx, sy, sz, m, b=.03, M=None, c=1.0):
        """Kasten mit gefasten Kanten (Mitte x,y; z = Unterkante)"""
        b = min(b, sx * .3, sy * .3, sz * .3); hx, hy = sx / 2, sy / 2; v = []; f = []
        def ring(ix, iy, zz): return [(x + a * (hx - ix) , y + bb * (hy - iy), zz) for a, bb in ()]
        pts = lambda e, zz: [(x - hx + b, y - hy + e, zz), (x + hx - b, y - hy + e, zz), (x + hx - e, y - hy + b, zz), (x + hx - e, y + hy - b, zz), (x + hx - b, y + hy - e, zz), (x - hx + b, y + hy - e, zz), (x - hx + e, y + hy - b, zz), (x - hx + e, y - hy + b, zz)]
        R = [pts(b, z), pts(0, z + b), pts(0, z + sz - b), pts(b, z + sz)]
        for r in R: v += r
        for k in range(3):
            for i in range(8): j = (i + 1) % 8; f.append((k * 8 + i, k * 8 + j, (k + 1) * 8 + j, (k + 1) * 8 + i))
        f.append(tuple(range(7, -1, -1))); f.append(tuple(range(24, 32))); s.add(v, f, m, False, M, c)
    def rohr(s, pts, r, m, n=8, M=None, c=1.0):
        """Rohr entlang einer Linie; r Zahl oder Liste"""
        P = [Vector(p) for p in pts]; v = []; f = []; up = Vector((0.13, .31, 1)).normalized()
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = t.cross(up)
            if u.length < .1: u = t.cross(Vector((1, 0, 0)))
            u.normalize(); w = t.cross(u); rr = r[i] if isinstance(r, (list, tuple)) else r
            for k in range(n): a = 2 * pi * k / n; v.append(tuple(p + u * cos(a) * rr + w * sin(a) * rr))
        for i in range(len(P) - 1):
            for k in range(n): j = (k + 1) % n; f.append((i * n + k, i * n + j, (i + 1) * n + j, (i + 1) * n + k))
        f.append(tuple(range(n - 1, -1, -1))); f.append(tuple(range((len(P) - 1) * n, len(P) * n))); s.add(v, f, m, True, M, c)
    def kugel(s, x, y, z, rx, ry, rz, m, n=14, k=8, c=1.0):
        v = []; f = []
        for i in range(k + 1):
            t = pi * i / k
            for j in range(n): a = 2 * pi * j / n; v.append((x + rx * sin(t) * cos(a), y + ry * sin(t) * sin(a), z + rz * cos(t)))
        for i in range(k):
            for j in range(n): q = (j + 1) % n; f.append((i * n + j, (i + 1) * n + j, (i + 1) * n + q, i * n + q))
        s.add(v, f, m, True, None, c)
    def kristall(s, x, y, z, r, h, m='kristall', n=6, kipp=0.0, dreh=0.0):
        M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(dreh, 4, 'Z') @ Matrix.Rotation(kipp, 4, 'Y')
        s.dreh([(0.001, 0), (r, h * .3), (r * .82, h * .68), (0.001, h)], m, n, M, False)
    def sichel(s, x, y, z, R, dicke, m, M=None):
        """Mondsichel in der xz-Ebene, Öffnung nach rechts"""
        n = 22; v = []; f = []
        for i in range(n + 1):
            t = i / n; a = math.radians(48 + 264 * t); w = R * .34 * sin(pi * t) ** .8 + .002; d = dicke * (.25 + .75 * sin(pi * t))
            c = Vector((x + cos(a) * (R - w * .5), y, z + sin(a) * (R - w * .5))); e = Vector((cos(a), 0, sin(a)))
            v += [tuple(c + e * w * .5), tuple(c + Vector((0, d, 0))), tuple(c - e * w * .5), tuple(c - Vector((0, d, 0)))]
        for i in range(n):
            for k in range(4): j = (k + 1) % 4; f.append((i * 4 + k, i * 4 + j, i * 4 + 4 + j, i * 4 + 4 + k))
        s.add(v, f, m, True, M)
    def fertig(s, ao=.55, hoehe=1.2):
        me = bpy.data.meshes.new(s.name); me.from_pydata(s.v, [], s.f); names = sorted(set(s.m))
        for n in names: me.materials.append(mat(n))
        me.polygons.foreach_set('material_index', [names.index(n) for n in s.m]); me.polygons.foreach_set('use_smooth', s.sm)
        ob = bpy.data.objects.new(s.name, me); bpy.context.collection.objects.link(ob)
        import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        ca = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
        for i, p in enumerate(me.vertices): k = ao + (1 - ao) * min(1, max(0, p.co.z / hoehe)) ** .6; k *= s.c[i]; ca.data[i].color = (k, k, k, 1)
        me.color_attributes.active_color = ca; print(s.name, len(me.loops) - 2 * len(me.polygons), 'Dreiecke'); return ob

def achteck(r): return r / cos(pi / 8)

# ---------- Mondbrunnen: achteckiges Becken auf zwei Stufen, Säule, zwei Schalen, Sichelmond ----------
t = Teil('brunnen'); A8 = pi / 8
for r, z0, z1 in ((3.25, 0, .16), (2.95, .16, .32)): t.dreh([(achteck(r), z0), (achteck(r), z1 - .03), (achteck(r - .03), z1), (achteck(r - .6), z1)], 'stein', 8, None, False, A8, .92)
R = 2.5; t.dreh([(achteck(x), z) for x, z in ((R + .06, .32), (R + .06, .42), (R - .02, .46), (R - .02, .82), (R + .1, .88), (R + .13, .94), (R + .13, 1.0), (R + .09, 1.04), (R - .24, 1.04), (R - .28, 1.0), (R - .28, .4))], 'stein', 8, None, False, A8)
for i in range(8):   # Eckpfeiler mit Goldknauf, dazwischen Reliefplatte mit Kristall
    a = A8 + i * pi / 4; M = Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((achteck(R) - .02, 0, 0)); t.kasten(0, 0, .32, .3, .34, .82, 'sims', .03, M); t.kugel(cos(a) * (achteck(R) - .02), sin(a) * (achteck(R) - .02), 1.22, .1, .1, .11, 'gold', 10, 6)
    a += pi / 8; M = Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((R + .0, 0, 0)); t.kasten(0, 0, .53, .08, .8, .24, 'sims', .025, M); t.kristall(cos(a) * (R + .05), sin(a) * (R + .05), .54, .06, .22)
t.dreh([(R - .27, .86), (0.001, .86)], 'wasser', 32)
t.dreh([(.72, .4), (.72, .95), (.6, 1.02), (.42, 1.08), (.3, 1.2), (.26, 1.4), (.3, 1.62), (.42, 1.72), (.3, 1.8)], 'stein', 20)
t.dreh([(.3, 1.76), (.8, 1.86), (1.22, 2.04), (1.34, 2.16), (1.36, 2.24), (1.28, 2.26), (1.2, 2.2), (.2, 2.06)], 'stein', 28); t.dreh([(1.2, 2.21), (0.001, 2.21)], 'wasser', 28)
t.dreh([(1.37, 2.13), (1.4, 2.17), (1.37, 2.21)], 'gold', 28)
t.dreh([(.24, 2.05), (.18, 2.4), (.16, 2.75), (.26, 2.86), (.18, 2.92)], 'sims', 16)
t.dreh([(.18, 2.88), (.46, 2.96), (.66, 3.1), (.68, 3.17), (.6, 3.18), (.1, 3.06)], 'stein', 22); t.dreh([(.6, 3.15), (0.001, 3.15)], 'wasser', 22)
t.dreh([(.1, 3.05), (.07, 3.42), (.15, 3.48), (.05, 3.56)], 'gold', 12); t.sichel(0, 0, 4.0, .44, .07, 'gold'); t.kristall(.08, 0, 3.8, .1, .4)
for n, r0, z0, r1, z1, w in ((8, 1.3, 2.24, 1.9, .86, .05), (6, .64, 3.17, .98, 2.21, .032)):   # Wasserstrahlen
    for i in range(n):
        a = i * 2 * pi / n; P = []; 
        for k in range(8): u = k / 7; r = r0 + (r1 - r0) * u; P.append((cos(a) * r, sin(a) * r, z0 + .1 * sin(pi * min(1, u * 2.2)) * (1 - u) - (z0 - z1) * u ** 1.9))
        t.rohr(P, [w * (.7 + .5 * k / 7) for k in range(8)], 'strahl', 6)
t.fertig(.7, .9)

# ---------- Laterne: gusseiserner Mast mit Schwanenhals und sechseckigem Glas ----------
t = Teil('laterne')
t.dreh([(.24, 0), (.24, .08), (.18, .13), (.16, .3), (.1, .4), (.06, .5), (.05, 1.1), (.075, 1.14), (.075, 1.2), (.045, 1.25), (.04, 2.3), (.07, 2.36), (.07, 2.42), (.03, 2.46), (.02, 2.75), (.001, 2.8)], 'eisen', 12)
t.dreh([(.078, 1.145), (.09, 1.17), (.078, 1.195)], 'gold', 12); t.kugel(0, 0, 2.82, .05, .05, .06, 'gold', 8, 6)
P = [(0, 0, 2.2)] + [(.36 - .36 * cos(a), 0, 2.36 + .32 * sin(a)) for a in [pi * k / 10 for k in range(1, 9)]] ; t.rohr(P, .024, 'eisen', 7)
P = [(.03, 0, 1.95), (.14, 0, 2.02), (.24, 0, 2.16), (.27, 0, 2.3), (.2, 0, 2.36), (.15, 0, 2.3)]; t.rohr(P, .015, 'eisen', 6)
X = P0 = .66; M = Matrix.Translation((X, 0, 0)); 
t.rohr([(X, 0, 2.52), (X, 0, 2.32)], .016, 'eisen', 6)
t.dreh([(.02, 2.36), (.06, 2.3), (.19, 2.2), (.2, 2.17), (.14, 2.17)], 'eisen', 6, M, False); t.dreh([(.12, 2.17), (.135, 2.0), (.1, 1.84)], 'glas', 6, M, False); t.dreh([(.12, 1.85), (.13, 1.82), (.06, 1.76), (.001, 1.7)], 'eisen', 6, M, False)
for i in range(6): a = i * pi / 3; t.rohr([(X + cos(a) * .125, sin(a) * .125, 2.18), (X + cos(a) * .14, sin(a) * .14, 2.0), (X + cos(a) * .105, sin(a) * .105, 1.83)], .009, 'gold', 5)
t.fertig(.75, 1)

# ---------- Weltentor: Steinbogen aus Keilsteinen, Säulen mit Kristalladern, Sichelmond ----------
t = Teil('tor')
t.dreh([(3.5, 0), (3.5, .14), (3.44, .18), (3.1, .18), (3.1, .32), (3.04, .36), (0.001, .36)], 'stein', 40)
t.dreh([(2.1, .365), (2.16, .385), (2.22, .365)], 'gold', 40)
for sx in (-1, 1):
    x = sx * 2.35; t.kasten(x, 0, .3, 1.0, 1.0, .34, 'sims', .05); t.kasten(x, 0, .62, .8, .8, .2, 'stein', .05)
    for k in range(4): t.kasten(x, 0, .8 + k * .5, .66 + .02 * (k % 2), .66 + .02 * (k % 2), .5, 'stein', .035, None, .9 + .1 * (k % 2))
    t.kasten(x, 0, 2.8, .84, .84, .16, 'sims', .04); t.dreh([(.44, 2.94), (.44, 3.0)], 'gold', 4, Matrix.Translation((x, 0, 0)), False, pi / 4)
    for sy in (-1, 1): t.kristall(x, sy * .33, 1.1, .09, 1.3, 'kristall', 4)
    t.kasten(x + sx * .55, 0, .3, .5, .6, 1.1, 'stein', .06); t.kristall(x + sx * .6, .05, 1.36, .13, .7, 'kristall', 6, sx * .18); t.kristall(x + sx * .48, -.16, 1.36, .08, .42, 'kristall', 6, -sx * .2)
n = 15
for i in range(n):   # Keilsteine
    a0, a1 = pi * i / n + .012, pi * (i + 1) / n - .012; hi = 2.78 + (.14 if i == n // 2 else .03 * (i % 2)); lo, d = 2.02, .34 + .03 * (i % 2)
    v = [(cos(a) * r, y, 2.95 + sin(a) * r) for r in (lo, hi) for a in (a0, a1) for y in (-d, d)]
    t.add(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], 'stein', False, None, .88 + .12 * (i % 2))
v = []; f = []   # Bogenkern schließt die Fugen
for k in range(29):
    a = pi * k / 28; v += [(cos(a) * r, y, 2.95 + sin(a) * r) for r, y in ((2.06, -.3), (2.72, -.3), (2.72, .3), (2.06, .3))]
for k in range(28):
    for q in range(4): j = (q + 1) % 4; f.append((k * 4 + q, k * 4 + j, k * 4 + 4 + j, k * 4 + 4 + q))
t.add(v, f, 'stein', False, None, .5)
for sy in (-1, 1): t.rohr([(cos(pi * k / 28) * 2.4, sy * .36, 2.95 + sin(pi * k / 28) * 2.4) for k in range(29)], .035, 'kristall', 5)
t.sichel(0, 0, 6.35, .62, .12, 'gold'); t.kristall(.1, 0, 6.08, .13, .55); t.fertig(.7, 1.2)

# ---------- Marktstand: Holzgerüst, gestreifte Markise mit Bogensaum, Auslage ----------
t = Teil('stand')
for x in (-1.35, 1.35):
    for y, h in ((-.7, 2.25), (.7, 2.75)): t.kasten(x, y, 0, .12, .12, h, 'holz', .02); t.kasten(x, y, 0, .2, .2, .14, 'holz', .02)
    t.rohr([(x, -.7, 2.2), (x, .7, 2.7)], .05, 'holz', 6); t.rohr([(x, -.7, 1.7), (x * .72, -.7, 2.16)], .035, 'holz', 6)
for y, z in ((-.7, 2.2), (.7, 2.7)): t.rohr([(-1.5, y, z), (1.5, y, z)], .05, 'holz', 6)
t.kasten(0, -.42, .84, 2.9, .85, .09, 'holz', .02); t.kasten(0, -.78, .1, 2.6, .06, .72, 'holz', .015, None, .85); t.kasten(0, .62, .1, 2.6, .06, 1.5, 'holz', .015, None, .7)
for k in range(5): t.kasten(-1.04 + k * .52, -.82, .1, .045, .05, .72, 'holz', .01, None, 1.05)
t.kasten(0, .4, 1.35, 2.6, .4, .06, 'holz', .015)
N = 10
for i in range(N):   # Markise, je Bahn eine Farbe, vorn Bogensaum
    x0, x1 = -1.62 + 3.24 * i / N, -1.62 + 3.24 * (i + 1) / N; m = 'stoff' if i % 2 else 'stoff2'; v = []; f = []; K = 6
    for k in range(K + 1): u = k / K; y = .95 - 2.15 * u; z = 2.86 - .62 * u - .1 * sin(pi * u); v += [(x0, y, z), (x1, y, z)]
    for k in range(K): f.append((2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2))
    y, z = v[-1][1:]; o = len(v); v += [(x0, y, z), (x1, y, z)] + [(x0 + (x1 - x0) * j / 6, y - .02, z - .16 - .1 * sin(pi * j / 6)) for j in range(7)]
    f.append((o, o + 1) + tuple(range(o + 8, o + 1, -1))); t.add(v, f, m)
def kiste(x, y, z, frucht, m):
    t.kasten(x, y, z, .6, .42, .05, 'holz', .01)
    for sy in (-1, 1): t.kasten(x, y + sy * .2, z, .6, .035, .2, 'holz', .01)
    for sx in (-1, 1): t.kasten(x + sx * .29, y, z, .035, .42, .2, 'holz', .01)
    for i in range(4):
        for j in range(3): t.kugel(x - .2 + i * .133, y - .12 + j * .12, z + .15 + .03 * ((i + j) % 2), .068, .068, .064, m, 8, 5)
kiste(-1.0, -.45, .93, 1, 'rot'); kiste(-.32, -.45, .93, 1, 'gold'); kiste(1.02, -.45, .93, 1, 'gruen')
for i, (x, h) in enumerate(((.28, .3), (.44, .24), (.6, .32))): t.dreh([(.001, 0), (.075, .01), (.085, h * .4), (.03, h * .7), (.03, h), (.045, h + .01)], ('glas2', 'kristall', 'rot')[i], 10, Matrix.Translation((x, -.45, .93)))
for i in range(6): x = -1.05 + i * .42; h = .22 + .06 * (i % 3); t.dreh([(.001, 0), (.1, .01), (.12, h * .5), (.06, h * .85), (.08, h)], ('gold', 'stein', 'glas2')[i % 3], 10, Matrix.Translation((x, .42, 1.41)))
t.kasten(1.5, .1, 0, .62, .62, .5, 'holz', .03, Matrix.Translation((.45, 0, 0))); t.dreh([(.24, 0), (.31, .35), (.31, .5), (.25, .85), (.22, .85), (.001, .8)], 'holz', 14, Matrix.Translation((-1.95, -.2, 0)))
for z in (.2, .62): t.dreh([(.285, z), (.315, z + .03), (.29, z + .08)], 'eisen', 14, Matrix.Translation((-1.95, -.2, 0)))
t.fertig(.7, 1)

# ---------- Banner: Mast mit blauem Mondtuch ----------
t = Teil('banner')
t.dreh([(.26, 0), (.26, .12), (.16, .2), (.07, .3), (.05, .4), (.04, 4.2), (.07, 4.25), (.001, 4.45)], 'holz', 10); t.kugel(0, 0, 4.45, .09, .09, .1, 'gold', 10, 6); t.rohr([(-.06, 0, 4.0), (1.05, 0, 4.0)], .028, 'holz', 6); t.kugel(1.07, 0, 4.0, .05, .05, .05, 'gold', 8, 5)
v = []; f = []; K, L = 14, 6
for k in range(K + 1):
    for l in range(L + 1): u, w = l / L, k / K; v.append((.12 + .86 * u, .05 * sin(w * 7 + u * 2) * w, 3.97 - 2.1 * w - (.28 * (1 - abs(2 * u - 1)) * (w > .99))))
for k in range(K):
    for l in range(L): a = k * (L + 1) + l; f.append((a, a + 1, a + L + 2, a + L + 1))
t.add(v, f, 'stoff', True); t.sichel(.55, -.045, 3.1, .3, .012, 'gold'); t.sichel(.55, .06, 3.1, .3, .012, 'gold')
for x in (.12, .98): t.rohr([(x, .05 * sin(k / 8 * 7 + (x - .12) / .43) * k / 8, 3.97 - 2.1 * k / 8) for k in range(9)], .018, 'gold', 5)
t.fertig(.8, 1)

# ---------- Bank, Wegweiser, Blumenkübel ----------
t = Teil('bank')
for x in (-.75, .75): t.kasten(x, 0, 0, .16, .5, .42, 'stein', .03); t.kasten(x, .24, .4, .1, .08, .55, 'eisen', .02)
for k in range(3): t.kasten(0, -.17 + k * .17, .42, 1.9, .15, .06, 'holz', .015)
for k in range(2): t.kasten(0, .22, .6 + k * .2, 1.9, .05, .15, 'holz', .015)
t.fertig(.7, .6)
t = Teil('wegweiser')
t.kasten(0, 0, 0, .5, .5, .16, 'stein', .04); t.kasten(0, 0, .1, .16, .16, 2.5, 'holz', .03); t.dreh([(.16, 2.6), (.001, 2.85)], 'eisen', 4, None, False, pi / 4)
for z, a, l in ((2.15, .15, 1), (1.75, pi - .25, .9), (1.38, .5, .85)):
    M = Matrix.Rotation(a, 4, 'Z'); v = [(x, y, zz + z) for y in (.08, .14) for x, zz in ((-.15, 0), (l - .12, 0), (l + .06, .13), (l - .12, .26), (-.15, .26))]
    t.add(v, [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)] + [(i, i + 5, (i + 1) % 5 + 5, (i + 1) % 5) for i in range(5)], 'holz', False, M); t.kugel(cos(a) * .0 - sin(a) * .15, sin(a) * .0 + cos(a) * .15, z + .13, .03, .03, .03, 'eisen', 6, 4)
t.fertig(.7, 1)
t = Teil('kuebel')
t.dreh([(.34, 0), (.36, .06), (.3, .12), (.42, .45), (.5, .52), (.5, .58), (.42, .58), (.4, .5), (.001, .5)], 'stein', 16)
for i in range(46):
    a, r = random.uniform(0, 6.28), .4 * math.sqrt(random.random()); x, y, h = cos(a) * r, sin(a) * r, random.uniform(.2, .46) * (1.2 - r); d = random.uniform(0, 6.28)
    w = Vector((cos(d) * .07, sin(d) * .07, 0)); tip = Vector((x * 1.35, y * 1.35, .5 + h)); b = Vector((x, y, .5)); mid = (b + tip) / 2 + Vector((0, 0, .06)); t.add([b - w * .4, b + w * .4, mid + w, tip, mid - w], [(0, 1, 2, 3, 4)], 'laub')
    if i % 2 == 0:
        for q in range(5): e = q * 1.257; p = Vector((cos(e), sin(e), .25)) * .055; s2 = Vector((-sin(e), cos(e), 0)) * .032; t.add([tip, tip + p * .6 + s2, tip + p, tip + p * .6 - s2], [(0, 1, 2, 3)], 'bluete')
t.fertig(.75, .6)

# ---------- Werkstatt des Professoriums: runde Sternwarte mit Kupferkuppel, Rippen, Fernrohr und Schornstein (Tür nach -y) ----------
t = Teil('werkstatt'); RW = 4.2
t.dreh([(4.5, -1.2), (4.5, .5), (4.42, .6), (4.25, .62)], 'stein', 32); t.dreh([(RW, .6), (RW, 3.3)], 'putz', 32)
t.dreh([(4.24, 3.2), (4.42, 3.3), (4.42, 3.5), (4.56, 3.6), (4.56, 3.74), (4.36, 3.8)], 'sims', 32)
t.dreh([(4.36 * cos(a), 3.78 + 2.9 * sin(a)) for a in [pi / 2 * k / 12 for k in range(12)]] + [(.5, 6.66)], 'kupfer', 40)
t.dreh([(.62, 6.55), (.62, 6.8), (.5, 6.86), (.5, 7.1), (.66, 7.16), (.66, 7.26), (.05, 7.5)], 'gold', 16); t.kristall(0, 0, 7.4, .3, 1.1)
for i in range(16):
    a = i * pi / 8; t.rohr([(4.4 * cos(b) * cos(a), 4.4 * cos(b) * sin(a), 3.78 + 2.94 * sin(b)) for b in [pi / 2 * k / 9 for k in range(9)]], .055, 'gold', 5)
for i in range(8):   # Fachwerkpfosten und Rundbogenfenster, Türseite frei
    a = -pi / 2 + (i + .5) * pi / 4; M = Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((RW, 0, 0)); t.kasten(0, 0, .55, .3, .34, 2.75, 'holz', .04, M)
    if i in (7,): continue
    a = -pi / 2 + (i + 1) * pi / 4; M = Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((RW + .02, 0, 0))
    o = [(.02, x, z) for x, z in [(-.45, 1.3), (.45, 1.3)] + [(.45 * cos(b), 2.2 + .45 * sin(b)) for b in [pi * k / 8 for k in range(9)]]]; t.add(o, [tuple(range(11))], 'glas', False, M)
    t.rohr([(.05, x * 1.1, z) for _, x, z in o] + [(.05, -.5, 1.3)], .065, 'sims', 5, M); t.rohr([(.06, 0, 1.3), (.06, 0, 2.62)], .028, 'eisen', 4, M); t.rohr([(.06, -.45, 2.0), (.06, .45, 2.0)], .028, 'eisen', 4, M); t.kasten(.1, 0, 1.12, .34, 1.3, .13, 'sims', .03, M)
t.kasten(0, -4.3, 0, 2.5, .8, .22, 'stein', .04); t.kasten(0, -4.75, -.2, 3.1, .8, .28, 'stein', .04)   # Eingang
for x in (-1, 1): t.kasten(x, -4.3, .2, .32, .5, 2.2, 'stein', .05)
v = [(cos(a) * r, y, 2.35 + sin(a) * r) for a in [pi * k / 12 for k in range(13)] for r, y in ((.84, -4.56), (1.2, -4.56), (1.2, -4.0), (.84, -4.0))]
t.add(v, [(k * 4 + q, k * 4 + (q + 1) % 4, k * 4 + 4 + (q + 1) % 4, k * 4 + 4 + q) for k in range(12) for q in range(4)], 'stein')
t.add([(-.86, -4.28, .2), (.86, -4.28, .2)] + [(.86 * cos(a), -4.28, 2.35 + .86 * sin(a)) for a in [pi * k / 10 for k in range(11)]], [tuple(range(13))], 'holz', False, None, .8)
for z in (.7, 2.1): t.kasten(0, -4.32, z, 1.6, .05, .1, 'eisen', .01)
t.kugel(.55, -4.36, 1.35, .07, .07, .07, 'gold', 8, 6)
def zahnrad(x, y, z, r, zn, M=None):
    for i in range(zn): a = 2 * pi * i / zn; t.kasten(0, 0, 0, r * .3, .12, r * .3, 'gold', .02, Matrix.Translation((x + cos(a) * r, y, z + sin(a) * r)) @ Matrix.Rotation(-a, 4, 'Y') @ Matrix.Translation((0, 0, -r * .15)))
    t.rohr([(x + cos(2 * pi * k / 24) * r * .86, y, z + sin(2 * pi * k / 24) * r * .86) for k in range(25)], r * .11, 'gold', 6)
    for k in range(3): a = pi * k / 3; t.rohr([(x - cos(a) * r * .85, y, z - sin(a) * r * .85), (x + cos(a) * r * .85, y, z + sin(a) * r * .85)], r * .06, 'gold', 5)
    t.kugel(x, y, z, r * .2, .1, r * .2, 'eisen', 8, 6)
zahnrad(0, -4.62, 4.0, .62, 12); zahnrad(.92, -4.5, 3.72, .34, 8)
M = Matrix.Translation((0, -1.6, 5.6)) @ Matrix.Rotation(math.radians(48), 4, 'X')   # Fernrohr durch die Kuppel
t.dreh([(.5, -.4), (.5, 1.7), (.58, 1.75), (.58, 1.95), (.42, 2.0), (.42, 3.1), (.52, 3.15), (.52, 3.4), (.44, 3.42)], 'kupfer', 18, M); t.dreh([(.6, 1.72), (.63, 1.85), (.6, 1.98)], 'gold', 18, M); t.dreh([(.54, 3.12), (.57, 3.28), (.54, 3.42)], 'gold', 18, M); t.dreh([(.45, 3.36), (.001, 3.42)], 'glas3', 18, M)
t.rohr([(3.2, 1.6, 3), (3.5, 1.7, 5.4), (3.4, 1.7, 6.0), (3.7, 1.8, 6.6)], .24, 'kupfer', 12); t.dreh([(.24, 0), (.42, .12), (.42, .24), (.1, .5)], 'eisen', 12, Matrix.Translation((3.72, 1.8, 6.7)))
t.fertig(.72, 1.4)

# ---------- Luftschiff Nautilux: gerippte Hülle, Holzrumpf, Flossen, Segel, Luftschraube (Bug nach +x) ----------
t = Teil('luftschiff'); L, RH, ZH = 9.2, 3.4, 6.2; MX = Matrix.Translation((0, 0, ZH)) @ Matrix.Rotation(pi / 2, 4, 'Y')
hr = lambda u: RH * (max(0, 1 - abs(u) ** 2.3)) ** .62
for i in range(12):   # Stoffbahnen, jede leicht gewölbt
    v = []; f = []; K = 22
    for k in range(K + 1):
        u = -1 + 2 * k / K; r = hr(u)
        for q in range(4): a = (i + q / 3) * pi / 6; b = r * (1 + .035 * sin(pi * q / 3)); v.append((u * L, cos(a) * b, ZH + sin(a) * b))
    for k in range(K):
        for q in range(3): f.append((k * 4 + q, k * 4 + q + 1, k * 4 + q + 5, k * 4 + q + 4))
    t.add(v, f, 'huelle' if i % 2 else 'stoff', True); a = i * pi / 6; t.rohr([(u * L, cos(a) * hr(u) * 1.005, ZH + sin(a) * hr(u) * 1.005) for u in [-.98 + 1.96 * k / 20 for k in range(21)]], .045, 'gold', 4)
for u in (-.6, 0, .6): r = hr(u) * 1.03; t.rohr([(u * L, cos(2 * pi * k / 28) * r, ZH + sin(2 * pi * k / 28) * r) for k in range(29)], .09, 'holz', 5)
t.dreh([(.9, L - .75), (.55, L - .2), (.12, L + .3), (.03, L + 1.3)], 'gold', 14, MX); t.dreh([(.9, -L + .75), (.5, -L - .1), (.02, -L - .3)], 'gold', 14, MX)
for a in (0, pi / 2, pi, 3 * pi / 2):   # Heckflossen
    M = Matrix.Translation((0, 0, ZH)) @ Matrix.Rotation(a, 4, 'X'); o = [(-6.2, 1.6), (-7.4, 3.9), (-9.6, 4.3), (-9.0, 2.4), (-9.2, .6)]
    t.add([(x, y, z) for y in (-.06, .06) for x, z in o], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)], 'stoff', False, M); t.rohr([(x, 0, z) for x, z in o], .08, 'gold', 5, M)
v = []; f = []; K = 16; PR = [(0, -1), (.35, -.92), (.72, -.6), (.95, -.1), (1.0, .35), (1.05, .4), (1.05, .5), (.94, .5)]; PR = [(-a, b) for a, b in PR[:0:-1]] + PR   # Rumpf
for k in range(K + 1):
    u = -1 + 2 * k / K; w = 1.35 * (1 - abs(u) ** 3.2 * .92); h = 1.0 + (.55 * u ** 2 if u > 0 else .3 * u ** 2)
    for a, b in PR: v.append((u * 4.6 + (.35 * b if u > .8 else 0), a * w, 1.1 + (b * .95 if b < 0 else b * h) + .5 * abs(u) ** 3))
n = len(PR)
for k in range(K):
    for q in range(n - 1): f.append((k * n + q, k * n + q + 1, k * n + n + q + 1, k * n + n + q))
f += [tuple(range(n)), tuple(range(K * n, K * n + n))]; t.add(v, f, 'holz')
t.kasten(-.1, 0, 1.15, 7.6, 2.2, .1, 'holz', .01, None, .8); t.kasten(-2.6, 0, 1.2, 2.4, 1.7, 1.5, 'holz', .06, None, 1.1); t.kasten(-2.6, 0, 2.7, 2.8, 2.1, .16, 'stoff', .05)
for x in (-3.2, -2.1):
    for sy in (-1, 1): t.kasten(x, sy * .86, 1.75, .62, .06, .6, 'glas', .02); t.kasten(x, sy * .87, 1.65, .8, .08, .09, 'gold', .01)
for sy in (-1, 1):
    for x in (-3.4, -1.1, 1.2, 3.2): t.rohr([(x, sy * 1.2, 1.7), (x * 1.15, sy * 1.7, ZH - 2.4)], .035, 'eisen', 4)
    for k in range(6): t.dreh([(.14, 0), (.17, .02), (.14, .05)], 'gold', 10, Matrix.Translation((-2.6 + k * 1.0, sy * 1.27, 1.1)) @ Matrix.Rotation(-sy * pi / 2, 4, 'X'))
    v = [(1.5 + 2.6 * u, sy * (1.5 + 3.2 * w + .3 * sin(pi * u)), 1.7 + 1.9 * w - .5 * u + .2 * sin(pi * w)) for w in (0, .25, .5, .75, 1) for u in (0, .33 * (1), .66, 1 - .5 * w)]
    t.add(v, [(r * 4 + q, r * 4 + q + 1, r * 4 + q + 5, r * 4 + q + 4) for r in range(4) for q in range(3)], 'stoff2', True); t.rohr([(1.5, sy * 1.2, 1.5), (1.5, sy * 4.8, 3.7)], .07, 'holz', 5)
MX = Matrix.Translation((-4.7, 0, 2.0)) @ Matrix.Rotation(-pi / 2, 4, 'Y'); t.dreh([(.35, -.3), (.35, .3), (.2, .5), (.02, .7)], 'gold', 12, MX)
for k in range(4): a = k * pi / 2 + .3; e = Vector((0, cos(a), sin(a))); q = Vector((.12, -sin(a) * .3, cos(a) * .3)); c = Vector((-5.1, 0, 2.0)); t.add([c + e * .2 - q * .4, c + e * .2 + q * .4, c + e * 1.5 + q, c + e * 1.7, c + e * 1.5 - q], [(0, 1, 2, 3, 4)], 'kupfer')
t.rohr([(4.6, 0, 2.6), (5.3, 0, 3.0), (5.4, 0, 2.6)], .05, 'eisen', 5); t.kugel(5.4, 0, 2.4, .22, .22, .28, 'glas', 10, 8); t.fertig(.9, 1)

# ---------- Echogrotte: Felskuppe mit Höhlenmund, Zacken und Kristallen (Öffnung nach -y) ----------
t = Teil('grotte')
def fels(x, y, z, rx, ry, rz, n=13, k=8, sd=0, c=1.0):
    rr = random.Random(sd); P = [rr.uniform(0, 6) for _ in range(6)]; v = []; f = []
    for i in range(k + 1):
        th = pi * i / k
        for j in range(n):
            a = 2 * pi * j / n; g = 1 + .14 * sin(3 * a + P[0] + 2 * th) + .1 * sin(5 * a + P[1]) * sin(3 * th + P[2]) + (rr.uniform(-.06, .06) if 0 < i < k else 0); v.append((x + rx * g * sin(th) * cos(a), y + ry * g * sin(th) * sin(a), z + rz * g * cos(th)))
    for i in range(k):
        for j in range(n): q = (j + 1) % n; f.append((i * n + j, (i + 1) * n + j, (i + 1) * n + q, i * n + q))
    t.add(v, f, 'fels', False, None, c)
fels(0, 1.3, 1.0, 3.3, 2.0, 2.9, 17, 10, 3); fels(-2.3, .2, .5, 1.25, 1.35, 2.3, 11, 8, 4); fels(2.35, .1, .5, 1.3, 1.3, 2.0, 11, 8, 5); fels(0, .1, 3.0, 2.1, 1.25, .95, 13, 7, 6); fels(-3.2, -.6, .1, .9, .8, .9, 9, 6, 7); fels(3.3, -.7, .1, .8, .9, .7, 9, 6, 8); fels(1.0, 1.4, 3.3, 1.3, 1.1, 1.5, 11, 7, 9)
t.add([(1.55 * cos(a), -.62, max(-.3, .9 + 1.5 * sin(a))) for a in [2 * pi * k / 20 for k in range(20)]], [tuple(range(20))], 'dunkel')
for x, l, r in ((-1.0, .7, .16), (-.5, .45, .11), (.1, .85, .18), (.62, .5, .12), (1.05, .72, .15)): t.dreh([(r, 0), (r * .6, -l * .5), (.01, -l)], 'fels', 6, Matrix.Translation((x, -.75, 2.5 - abs(x) * .35)), False)
for x, y, z, r, h, k in ((-1.9, -1.1, .1, .22, 1.3, -.25), (-2.25, -1.25, 0, .15, .85, -.5), (1.95, -1.15, .1, .2, 1.1, .3), (2.35, -1.0, 0, .13, .7, .55), (-1.2, .5, 3.4, .22, 1.2, -.3), (1.6, .9, 4.2, .17, .9, .3), (-1.6, -1.3, 0, .1, .5, .3)): t.kristall(x, y, z, r, h, 'kristall', 6, k)
t.fertig(.6, 1.6)

# ---------- Schwebende Insel (Radius 1, das Spiel skaliert): zerklüfteter Fels nach unten, Grasdecke, Tannen, Kristalle ----------
t = Teil('insel'); rr = random.Random(5); N = 26; rand = [1 + .09 * sin(3 * a + 1) + .07 * sin(5 * a + 2) + rr.uniform(-.03, .03) for a in [2 * pi * k / N for k in range(N)]]
v = []; f = []; PR = [(1.0, .02), (1.03, -.07), (.9, -.16), (.84, -.3), (.62, -.42), (.55, -.62), (.36, -.8), (.27, -1.05), (.12, -1.3), (.02, -1.5)]
for j, (r, z) in enumerate(PR):
    for k in range(N): a = 2 * pi * k / N; g = rand[k] * (1 + (.16 * sin(4 * a + j) + rr.uniform(-.09, .09)) * min(1, j / 3)); v.append((r * g * cos(a) + .06 * j / 9, r * g * sin(a), z + (rr.uniform(-.07, .07) if j > 1 else 0)))
for j in range(len(PR) - 1):
    for k in range(N): q = (k + 1) % N; f.append((j * N + k, (j + 1) * N + k, (j + 1) * N + q, j * N + q))
t.add(v, f, 'inselfels')
hg = lambda x, y: .03 + .1 * max(0, 1 - (x * x + y * y)) + .03 * sin(x * 5 + 1) * cos(y * 4)
v = []; f = []
for j in range(6):
    for k in range(N): a = 2 * pi * k / N; r = rand[k] * (1.03 if j == 5 else j / 5 + .001); x, y = r * cos(a), r * sin(a); v.append((x, y, hg(x, y) if j < 5 else -.05 - .05 * (k % 3)))
for j in range(5):
    for k in range(N): q = (k + 1) % N; f.append((j * N + k, (j + 1) * N + k, (j + 1) * N + q, j * N + q))
t.add(v, f, 'rasen', True)
for i in range(16):
    a = rr.uniform(0, 6.28); r = .35 + .5 * rr.random(); x, y = cos(a) * r, sin(a) * r; h = rr.uniform(.22, .4); z = hg(x, y) - .02; M = Matrix.Translation((x, y, z)); t.dreh([(.014, 0), (.01, h * .4)], 'holz', 5, M)
    for q in range(4): t.dreh([(h * (.27 - .055 * q), h * (.2 + .2 * q)), (h * .03, h * (.48 + .2 * q))], 'tanne', 7, M, False, q * .4, .75 + .1 * q)
for i in range(9): a = rr.uniform(0, 6.28); u = rr.random(); t.kristall(cos(a) * (.62 - .3 * u), sin(a) * (.62 - .3 * u), -.38 - .4 * u, .035, .3, 'kristall', 5, pi * .85, a)
t.fertig(1, 1)

# ---------- Mondschloss in der Ferne: Türme mit spitzen Dächern und Lichtern (Breite rund 100 m) ----------
t = Teil('schloss')
def turm(x, y, r, h, dach, n=12):
    M = Matrix.Translation((x, y, 0)); t.dreh([(r * 1.12, -30), (r, 2), (r * .96, h * .86), (r * 1.14, h * .9), (r * 1.14, h), (r * 1.02, h)], 'ferne', n, M); t.dreh([(r * 1.3, h - .3), (r * .75, h + dach * .35), (r * .3, h + dach * .75), (.02, h + dach)], 'dach', n, M); t.kugel(x, y, h + dach, r * .1, r * .1, r * .2, 'gold', 6, 4)
    for k in range(max(1, int(h / 9))):
        for a in range(0, n, 3): an = -pi / 2 + (a - n / 2) * .32; z = 6 + k * 9; w = r * .09; e = Vector((cos(an), sin(an), 0)); s2 = Vector((-sin(an), cos(an), 0)) * w; c = Vector((x, y, z)) + e * r * 1.02; t.add([c - s2, c + s2, c + s2 + Vector((0, 0, w * 3)), c + Vector((0, 0, w * 4.4)), c - s2 + Vector((0, 0, w * 3))], [(0, 1, 2, 3, 4)], 'licht')
for x, y, r, h, d in ((0, 0, 7, 62, 30), (-12, 4, 4.2, 48, 20), (12, 5, 4.6, 52, 22), (-22, 0, 5, 34, 18), (23, -1, 5, 30, 18), (-33, 5, 3.4, 40, 17), (35, 4, 3.6, 36, 17), (-44, 0, 4.4, 22, 14), (46, 0, 4.4, 24, 14), (-6, -8, 3, 38, 14), (7, -9, 3, 34, 14)): turm(x, y, r, h, d)
for x0, x1, h in ((-44, -22, 14), (-22, 22, 20), (22, 46, 14)): t.kasten((x0 + x1) / 2, 0, -30, x1 - x0, 5, 30 + h, 'ferne', .1)
for i in range(30): t.kasten(-43 + i * 3, -2.3, 13.9 if abs(-43 + i * 3) > 22 else 19.9, 1.5, .6, 1.4, 'ferne', .05)
t.fertig(.6, 40)

import os; os.makedirs(os.path.dirname(ZIEL) or '.', exist_ok=True)
bpy.ops.export_scene.gltf(filepath=ZIEL, export_format='GLB', export_yup=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_texcoords=False, export_animations=False)
print(ZIEL, os.path.getsize(ZIEL) // 1024, 'KB')
