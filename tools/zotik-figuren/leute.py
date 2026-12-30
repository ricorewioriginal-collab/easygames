"""Steckbriefe der Gefährten nach dem Master Sheet (MASTER_SHEETS_1.0_MAIN_CAST.png). Jede Funktion baut eine Figur mit dem Baukasten aus bau.py."""
import numpy as np, math
pi = math.pi
ss = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(v, float) - a) / (b - a), 0, 1))
GOLD = np.array([.80, .56, .24])
def saum(u0=None, v0=.95, c=GOLD):   # Goldborte am unteren (und seitlichen) Rand eines Schlauchteils
    def f(col, h, P, u, v, s):
        k = (v > v0) | ((v < 1 - v0) & False)
        if u0: k = k | (u < u0) | (u > 1 - u0)
        return np.where(k[:, None], c * (.8 + .4 * np.sin(P[:, 0] * 400 + P[:, 2] * 400)[:, None] ** 2), col), h + k * .5
    return f
def rockw(z0, z1, bein=.8):   # Rock/Mantel: oben Hüfte, nach unten mit den Beinen
    def f(P):
        k = ss(z0, z1, P[:, 2]) * bein; s = ss(-.13, .13, P[:, 0]); lo = ss(.62, .3, P[:, 2]) * .35 * k; return {'hips': 1 - k, 'leftLeg': (k - lo) * s, 'rightLeg': (k - lo) * (1 - s), 'leftKnee': lo * s, 'rightKnee': lo * (1 - s)}
    return f
def gemeinsam(b, haut, augen, haar, detail=.14):
    H = b.mat(haut, 'haut', detail=detail)
    def gesicht(col, h, P, u, v, s):   # Wangen und Lippen
        c, r = s.hc, s.hr; bl = np.exp(-(((np.abs(P[:, 0]) - .036) / .016) ** 2 + ((P[:, 2] - (c[2] - r[2] * .28)) / .014) ** 2)) * (P[:, 1] < c[1]) * (.28 if s.body == 'w' else .12); return col * (1 - bl[:, None]) + np.array([.93, .45, .42]) * bl[:, None], h
    b.M[H]['mal'] = gesicht
    P = b.raw['auge'][0]; e = P[P[:, 0] > 0]; ec = (e.min(0) + e.max(0)) / 2; yf = e[:, 1].min(); ir = np.array([int(augen[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    def auge(col, h, P, u, v, s):
        d = np.hypot(np.abs(P[:, 0]) - ec[0], P[:, 2] - ec[2]) + (P[:, 1] > yf + .014) * 1.; c = np.array([.95, .95, .96]) * np.ones_like(P); I = d < .0088; g = np.clip((ec[2] + .006 - P[:, 2]) / .014, 0, 1); c = np.where(I[:, None], ir * (.55 + .8 * g)[:, None], c); c = np.where(((d < .0088) & (d > .0076))[:, None], ir * .3, c); c = np.where((d < .0038)[:, None], .03, c)
        gl = np.hypot(P[:, 0] - np.sign(P[:, 0]) * ec[0] + .0028, P[:, 2] - ec[2] - .0032) < .0019; return np.where((gl & I)[:, None], 1., c), h
    return H, b.mat('#ffffff', 'glatt', mal=auge, tex=3), b.mat(haar, 'haar', glanz=0)
def stiefel(b, m, schnalle, sohle, zoben=.36, r=.066):
    for s, w in ((1, 'left'), (-1, 'right')):
        f = b.J[w + 'Ankle']; x = f[0]; ww = lambda P, f=f, w=w: (lambda k: {w + 'Ankle': 1 - k, w + 'Toe': k})(ss(f[1] - .1, f[1] - .17, P[:, 1]))
        R = lambda y, z, rx, rz: ((x + s * .004, f[1] - y, z), rx, rz); ax = dict(X=(1, 0, 0), Z=(0, 0, 1))
        b.loft([R(-.075, .06, .02, .035), R(-.06, .062, .043, .06), R(-.01, .075, .052, .076), R(.05, .07, .053, .068), R(.12, .054, .06, .052), R(.18, .047, .057, .044), R(.215, .042, .04, .033), R(.23, .038, .012, .012)], m, ww, 16, cap=True, **ax)
        b.loft([R(-.085, .011, .03, .013), R(-.06, .011, .053, .014), R(.02, .011, .05, .013), R(.1, .011, .064, .013), R(.18, .012, .062, .013), R(.232, .016, .02, .011)], sohle, ww, 12, cap=True, **ax)
        k = b.J[w + 'Knee']; cy = lambda z: f[1] + (k[1] - f[1]) * (z - .07) / .46
        b.loft([((x, cy(z) - .004, z), q, q * 1.08) for z, q in ((.07, .054), (.13, .055), (.2, .06), (.28, r), (zoben, r + .008), (zoben + .015, r + .012), (zoben + .012, r + .001))], m, w + 'Knee', 18)
        for z, q in ((.125, .060), (.245, .069)):
            b.loft([((x, cy(z) - .004, z + d), q + o, (q + o) * 1.08) for d, o in ((-.013, -.004), (-.01, .003), (.01, .003), (.013, -.004))], schnalle[0], w + 'Knee', 16); b.ring((x + s * .004, cy(z) - .004 - (q + .004) * 1.08, z), .014, .004, schnalle[1], w + 'Knee', sx=1.1)
        b.loft([((x, cy(zoben) - .004, zoben + d), r + o, (r + o) * 1.08) for d, o in ((-.03, .006), (-.025, .014), (.008, .018), (.016, .012))], schnalle[0], w + 'Knee', 18)
def guertel(b, z, m, gold, stein, f=.03, h=.026):
    b.loft([b.rumpfring(z + d, f + o) for d, o in ((h + .006, -.012), (h, .002), (0, .006), (-h, .002), (-h - .006, -.012))], m, {'spine': .5, 'hips': .5}, 30); y, rx, ry = b.schnitt(z); yy = y - ry - f - .012
    b.ring((0, yy, z), .034, .007, gold, {'spine': .5, 'hips': .5}); b.kugel((0, yy, z), (.02, .009, .02), stein, {'spine': .5, 'hips': .5}, 12, 6)
def tasche(b, x, y, z, m, deckel, gold, r=(.042, .026, .045)):
    a = math.atan2(x, -y); b.kasten((x, y, z), r, m, 'hips', (a, (0, 0, 1))); n = np.array([math.sin(a), -math.cos(a), 0]); b.kasten(np.array([x, y, z + r[2] * .45]) + n * .006, (r[0] * 1.06, r[1] * 1.05, r[2] * .55), deckel, 'hips', (a, (0, 0, 1))); b.kugel(np.array([x, y, z + r[2] * .02]) + n * (r[1] + .008), .008, gold, 'hips', 8, 5)
def armschiene(b, m, gold, x0=.09, x1=.012, r=(.052, .042)):
    for s, w in ((1, 'left'), (-1, 'right')):
        e, h = b.J[w + 'Elbow'], b.J[w + 'Wrist']; xa, xb = abs(e[0]) + x0, abs(h[0]) - x1; ax = dict(X=(0, 1, 0), Z=(0, 0, 1)); R = lambda x, q: ((s * x, e[1] - .002, e[2]), q, q)
        b.loft([R(xa - .004, r[0] - .008), R(xa, r[0]), R((xa + xb) / 2, (r[0] + r[1]) / 2 + .001), R(xb, r[1]), R(xb + .003, r[1] - .006)], m, w + 'Elbow', 14, **ax)
        for x, q in ((xa + .012, r[0]), (xb - .012, r[1])): b.loft([R(x - .009, q - .003), R(x - .007, q + .005), R(x + .007, q + .005), R(x + .009, q - .003)], gold, w + 'Elbow', 14, **ax)
def schulter(b, m, gold, r=.082, n=2, stein=None):
    for s, w in ((1, 'left'), (-1, 'right')):
        a = b.J[w + 'Arm']; ax = dict(X=(0, 1, 0), Z=(0, 0, 1), a0=-pi * .62, a1=pi * .62)
        for k in range(n):
            x = abs(a[0]) - .035 + k * .045; q = r - k * .006; ww = {w + 'Shoulder': .5, w + 'Arm': .5} if k == 0 else w + 'Arm'; R = lambda x, q: ((s * x, a[1] - .004, a[2] - .012), q, q)
            b.loft([R(x - .02, q * .55), R(x - .005, q * .86), R(x + .025, q), R(x + .065, q * 1.05)], m, ww, 14, **ax); b.loft([R(x + .06, q * 1.05), R(x + .064, q * 1.1), R(x + .072, q * 1.1), R(x + .076, q * 1.04)], gold, ww, 14, **ax)
        if stein: b.kugel((s * (abs(a[0]) + .02), a[1] - r * .75, a[2] + r * .38), (.016, .012, .016), stein, {w + 'Shoulder': .5, w + 'Arm': .5}, 10, 6)
def haarkappe(b, m, vorn=.5, seite=-.1, hinten=-.95, d=.014):
    c, r = b.hc, b.hr
    def sel(P):
        X, Y, Z = np.abs(P[:, 0] - c[0]) / r[0], -(P[:, 1] - c[1]) / r[1], (P[:, 2] - c[2]) / r[2]; l = np.where(Y > 0, seite + (vorn - seite) * np.minimum(1, Y * 1.4), seite + (hinten - seite) * np.minimum(1, -Y * 1.3)); return (Z > l) & (np.abs(P[:, 0]) < .12) & (P[:, 2] > b.J['neck'][2] + .02)
    b.huelle(sel, lambda P: d + .010 * np.clip((P[:, 2] - c[2]) / r[2], 0, 1), m, 'head')
def straehnen(b, m, zmin, n=26, seed=3, a0=.32, breit=.03, wellen=.02, lage=2, weit=1.0, a1=None):
    """Lange Haare: Strähnen vom Scheitel über den Kopf nach hinten/seitlich herab, unten in Wellen. a0: Winkel (Anteil von pi), ab dem Haare fallen"""
    rg = np.random.default_rng(seed); c, r = b.hc, b.hr; top = b.h1[2]; ch = b.J['chest'][2]
    def w(P): k = ss(c[2] - .08, ch, P[:, 2]) * .7; return {'head': 1 - k, 'chest': k}
    for L in range(lage):
        for i in range(n):
            t = (i + .5 * L + rg.uniform(-.2, .2)) / (n - .5); a = pi * (a0 + (2 - 2 * a0) * t); sx, sy = math.sin(a), -math.cos(a); o = .012 + .012 * (lage - 1 - L); back = -math.cos(a); ze = zmin + rg.uniform(-.04, .08); ph = rg.uniform(0, 6.28); K = 9
            p = lambda q, z, l=0, d=0: (c[0] + sx * (r[0] + o) * q + math.cos(a) * l + sx * d, c[1] + sy * (r[1] + o) * q + math.sin(a) * l + sy * d, z)
            zz = np.linspace(c[2] - r[2] * .3, ze, K)
            pts = [(sx * .012, c[1] + sy * .02 + .01, top + o), p(.62, top - .012 + o * .8), p(1.0, c[2] + r[2] * .42), p(1.09, c[2])]
            for j, z in enumerate(zz):
                g = j / (K - 1); pts.append(p(1.1 + (.45 if back <= .3 else .32) * weit * g, z, math.sin(ph + j * 1.25) * wellen * (.3 + g) + sx * 0, math.cos(ph + j * 1.25) * wellen * .6 * g))
            wd = breit * rg.uniform(.8, 1.25); b.rohr(pts, lambda v, wd=wd: wd * (.55 + .6 * math.sin(min(v * 1.5, 1) * pi / 2)) * (1 - max(0, v - .5) / .5) ** .65 + .002, m, w, 6, 24, .4, np.array([sx, sy, .15]))
def stachelhaar(b, m, n=70, lang=.075, seed=2, dick=.017, tief=-.5, heben=.5):
    rg = np.random.default_rng(seed); c, r = b.hc, b.hr
    for i in range(n):
        y = 1 - (i + .5) / n * (1 - tief); a = i * 2.39996 + rg.uniform(-.2, .2); q = math.sqrt(max(0, 1 - y * y)); d = np.array([math.sin(a) * q, -math.cos(a) * q, y])
        if d[1] < -.35 and y < .42: continue
        if abs(d[0]) > .55 and d[1] < -.1 and y < .1: continue
        s0 = c + d * r * .96; l = lang * rg.uniform(.7, 1.3) * (1 if y > 0 else .7); wo = d * .75 + np.array([rg.uniform(-.4, .4), (.25 if d[1] > -.5 else -.35), heben * (y > .1) - .55 * (y < .1)]) ; wo /= np.linalg.norm(wo)
        b.rohr([s0 - d * .012, s0 + d * .018 + wo * l * .25, s0 + wo * l * .65 + d * .012, s0 + wo * l + np.array([0, 0, -.12 * l])], lambda v: dick * (1 - v) ** .75 + .001, m, 'head', 6, 8, .55, d)
def pony(b, m, n=7, lang=.5, seed=5, breit=.02, scheitel=.01, h=.42, bogen=1.25):
    rg = np.random.default_rng(seed); c, r = b.hc, b.hr; top = b.h1[2]
    for i in range(n):
        t = (i + .5) / n * 2 - 1; a = t * bogen; sx, sy = math.sin(a), -math.cos(a); z1 = c[2] + r[2] * (h - lang * abs(t) ** 1.2 * 1.35 + rg.uniform(-.05, .05)); o = .012
        b.rohr([(scheitel, c[1] + .02, top + .014), (c[0] + sx * r[0] * .55 + scheitel * .5, c[1] + sy * r[1] * .75, top - .004), (c[0] + sx * (r[0] + o), c[1] + sy * (r[1] + o), c[2] + r[2] * .62), (c[0] + sx * (r[0] + o + .004), c[1] + sy * (r[1] + o + .002), z1)], lambda v, w=breit * rg.uniform(.85, 1.2): w * (1 - max(0, v - .45) / .55) ** .75 + .0015, m, 'head', 7, 12, .35, (sx, sy, .2))
def umw(b, y=.12):   # Umhang an eigene Knochen (umhang1–3)
    zz = (1.38, 1.0, .68); [b.J.__setitem__('umhang%d' % (i + 1), np.array([0, y + .04 * i, z])) for i, z in enumerate(zz)]
    return lambda P: (lambda k1, k2, k3: {'chest': 1 - k1, 'umhang1': k1 - k2, 'umhang2': k2 - k3, 'umhang3': k3})(ss(1.4, 1.2, P[:, 2]), ss(1.1, .9, P[:, 2]), ss(.78, .58, P[:, 2]))
def aermel(b, m, r0=.06, r1=.072, xa=-.17, xb=.125, falten=.05, trimm=None):
    z0, xe0 = b.zone, abs(b.J['leftElbow'][0])   # Arm unter dem Ärmel in Stofffarbe, damit beim Beugen keine Haut durchblitzt
    def zone(P): m_, o = z0(P); x = np.abs(P[:, 0]); return np.where((m_ < 0) & (x > xe0 + xa) & (x < xe0 + xb - .015) & (P[:, 2] > 1.25), m, m_), o
    b.zone = zone
    for s, w in ((1, 'left'), (-1, 'right')):
        e = b.J[w + 'Elbow']; ax = dict(X=(0, 1, 0), Z=(0, 0, 1)); R = lambda x, q, e=e, s=s: ((s * (abs(e[0]) + x), e[1], e[2] - .006), q, q); xe = abs(e[0]); ww = lambda P, w=w, xe=xe: (lambda k: {w + 'Arm': 1 - k, w + 'Elbow': k})(ss(xe - .05, xe + .05, np.abs(P[:, 0]))); g = lambda t: xa + (xb - xa) * t; q = lambda t: r0 + (r1 - r0) * t
        b.loft([R(g(0) - .015, r0 - .012), R(g(0), r0), R(g(.35), q(.35)), R(g(.65), q(.65)), R(g(.9), r1), R(g(1), r1 * .78 if not trimm else r1)], m, ww, 16, form=lambda a, v: (1 + falten * np.sin(a * 7 + v * 6), 0), **ax)
        if trimm is not None: b.loft([R(xb - .012, r1 - .002), R(xb - .01, r1 + .006), R(xb + .006, r1 + .006), R(xb + .008, r1 - .01)], trimm, ww, 16, **ax)
def mantel(b, m, innen, z1, offen=.32, weit=1.0, z0=1.02, n=12, tief=.05, f0=.03, seed=6):   # offener Mantelschoß ab der Taille
    y, rx, ry = b.schnitt(z0); L = [(z0, f0), (z0 - .1, f0 + .03 * weit), ((z0 + z1) / 2, f0 + .10 * weit), (z1 + .08, f0 + .165 * weit), (z1, f0 + .19 * weit)]
    b.loft([((0, y + .01 + i * .006, z), rx + f, ry + f) for i, (z, f) in enumerate(L)], m, rockw(z0 - .06, z0 - .3, .72), 40, pi * offen, pi * (2 - offen), form=zacken(n, tief, seed), dick=innen)
def riemen(b, m, von, nach, gold=None, breit=.017):   # Schultergurt schräg über Brust und Rücken
    for v in (-1, 1):
        pts = []
        for t in np.linspace(0, 1, 7):
            x, z = von[0] + (nach[0] - von[0]) * t, von[1] + (nach[1] - von[1]) * t; q = b.bP[(np.abs(b.bP[:, 0] - x) < .02) & (np.abs(b.bP[:, 2] - z) < .025)]; pts.append((x, (q[:, 1].min() - .026) if v < 0 else (q[:, 1].max() + .024), z))
        b.rohr(pts, breit, m, lambda P: (lambda k: {'chest': k, 'spine': 1 - k})(ss(1.08, 1.28, P[:, 2])), 8, 14, .3, (0, v, .3))
        if gold is not None and v < 0: b.ring(np.array(pts[3]) + [0, -.008, 0], .017, .004, gold, 'chest')
def kragen(b, m, r=.085, h=.09, offen=.16, innen=None, y=.035, z=1.45, w={'neck': .5, 'chest': .5}):
    b.loft([((0, y, z - .035), r * 1.35, r * 1.2), ((0, y, z), r * 1.02, r * .98), ((0, y + .004, z + h * .6), r * 1.02, r), ((0, y + .008, z + h), r * 1.18, r * 1.14)], m, w, 24, pi * offen, pi * (2 - offen), dick=innen if innen is not None else m)
def zacken(n, t, seed=1):   # ausgefranster Saum für loft(form=…)
    q = np.random.default_rng(seed).uniform(0, 1, 64)
    return lambda a, v: (1 + (np.sin(a * n) * .03 + np.sin(a * n * .5 + 1) * .025) * v, -(t * q[(np.arange(len(a))) % 64]) * (v > .99))
def bluete(b, c, m, mitte, r=.022, n=6, w='head', dirx=1):
    for i in range(n): a = 2 * pi * i / n; b.kugel((c[0] + dirx * .006, c[1] + math.cos(a) * r, c[2] + math.sin(a) * r), (.006, r * .75, r * .42), m, w, 8, 5, rot=(a * 1., (1, 0, 0)))
    b.kugel((c[0] + dirx * .012, c[1], c[2]), .008, mitte, w, 8, 5)

def griff(b, neig, aus=.05, w='rightWrist'):
    """Waffe in der rechten Hand. neig: Winkel von „längs am Arm nach oben“ (0, Stab) nach vorn (Schwert > 90). Rückgabe: Ort(u längs, s quer, f flach)"""
    h = b.J[w]; C = h + np.array([-.085, -.005, aus]); U = np.array([math.cos(neig), -math.sin(neig), 0]); F = np.array([0, 0, 1.]); S = np.cross(U, F); return (lambda u, s=0, f=0: C + U * u + S * s + F * f), F
def stab(b, holz, gold, stein, art=0, lang=(-.68, .84)):
    q, F = griff(b, .16); w = 'rightWrist'; a, e = lang; T = lambda *p, r, m, n=None, seg=7, flach=1: b.rohr([q(*x) for x in p], r, m, w, seg, n, flach, F)
    T((a, 0), (0, .004), (e, 0), r=lambda v: .0125 + .0035 * math.sin(v * 40) * (art == 1), m=holz, n=26 if art == 1 else 9)
    for u in (a, -.07, .07, e - .16, e - .02): T((u - .014, 0), (u + .014, 0), r=.019, m=gold, n=4, seg=9)
    T((e + .035, 0), (e + .11, 0), (e + .2, 0), r=lambda v: .036 * min(v / .35, (1 - v) / .65) + .0008, m=stein, n=9, seg=6)
    for s in (1, -1):
        if art == 1: T((e - .06, 0), (e + .02, s * .06, .01), (e + .12, s * .062), (e + .19, s * .02, -.01), r=lambda v: .012 * (1 - v * .7), m=holz, n=11); T((e + .02, 0, .0), (e + .06, 0, s * .055), (e + .13, 0, s * .04), r=lambda v: .009 * (1 - v * .7), m=holz, n=8)
        else: T((e - .04, 0), (e + .005, s * .062), (e + .085, s * .07), (e + .15, s * (.038 if art == 2 else .085)), r=lambda v: .012 * (1 - v) ** .5 + .0012, m=gold, n=12); T((e + .0, s * .055), (e - .035, s * .09), (e + .0, s * .115), r=lambda v: .008 * (1 - v) ** .5 + .001, m=gold, n=8)
    T((e + .0, 0), (e + .04, 0), r=lambda v: .024 - .008 * v, m=gold, n=4, seg=9)
def schwert(b, stahl, gold, griffm, stein, lang=.92):
    q, F = griff(b, 1.95, -.03); w = 'rightWrist'; T = lambda *p, r, m, n=None, seg=6, flach=1: b.rohr([q(*x) for x in p], r, m, w, seg, n, flach, F)
    T((-.13, 0), (.07, 0), r=.014, m=griffm, n=6, seg=8); T((-.16, 0), (-.125, 0), r=lambda v: .012 + .014 * math.sin(pi * v), m=gold, n=6, seg=8); T((.085, -.11), (.07, 0), (.085, .11), r=lambda v: .017 * (1 - abs(v - .5)), m=gold, n=9, flach=.8); T((.05, 0), (.115, 0), r=lambda v: .024 * math.sin(pi * (.15 + .7 * v)), m=stein, n=6)
    T((.08, 0), (lang * .5, 0), (lang, 0), r=lambda v: (.034 - .006 * v) * (1 if v < .85 else max(.02, (1 - v) / .15)), m=stahl, n=16, seg=4, flach=.22); T((.1, 0), (lang * .62, 0), r=lambda v: .009 * (1 - v * .6), m=stein, n=6, seg=4, flach=.95)
def mira(B):
    b = B.Bau('w'); b.kopf = 1.28; H, A, Br = gemeinsam(b, '#f6cfb0', '#3f9be0', '#2f5f9a'); J = b.J
    haar = b.mat('#4f9ae6', 'haar'); weiss = b.mat('#f3efe8'); blau = b.mat('#2b3f7c'); korsett = b.mat('#5a3724', 'leder'); leder = b.mat('#6b4028', 'leder'); dunkel = b.mat('#33241d', 'leder'); gold = b.mat('#cf9742', 'metall'); stein = b.mat('#58b8ff', 'leucht'); rot = b.mat('#a5342c'); lila = b.mat('#9a3fae'); sohle = b.mat('#241a16', 'leder')
    jeans = b.mat('#35508e')
    def zone(P):
        x, z = np.abs(P[:, 0]), P[:, 2]; m = np.full(len(P), -1); o = np.zeros(len(P)); t = (x < .185) & (z > .98) & (z < 1.385 + .25 * np.maximum(0, x - .05)); m[t] = weiss; o[t] = .012; k = (x < .19) & (z > 1.0) & (z < 1.205 - .1 * x + .02 * np.cos(x * 30)); m[k] = korsett; o[k] = .018; q = k & ((z > 1.193 - .1 * x + .02 * np.cos(x * 30)) | (np.abs(x - .052) < .004)); m[q] = gold; h = (z > .80) & (z <= 1.0) & (x < .25); m[h] = jeans; o[h] = .012; f = z < .375; m[f] = dunkel; o[f] = -.012; g = (x > J['leftWrist'][0] - .02) & (x < J['leftWrist'][0] + .10) & (z > 1.2); m[g] = dunkel; o[g] = .003; return m, o
    b.koerper(H, A, Br, zone)
    # Puffärmel, Kragen, Riemen
    aermel(b, weiss)
    guertel(b, 1.04, leder, gold, stein, .034, .024); guertel(b, .965, leder, gold, stein, .036, .02)
    armschiene(b, dunkel, gold); schulter(b, blau, gold, .078, 2, stein); stiefel(b, dunkel, (leder, gold), sohle, .37)
    # Rock vorn weiß, seitlich rote Taschen, Schurz hinten blau mit Goldrand
    rw = rockw(.95, .74, .7); y, rx, ry = b.schnitt(.93)
    ring = lambda z, f: ((0, y + .005, z), rx + f, ry + f)
    b.loft([ring(.955, .024), ring(.9, .036), ring(.84, .052), ring(.775, .066)], blau, rw, 40, form=zacken(9, .035, 4)); b.M.append(dict(b.M[weiss], mal=saum(.06, .93))); wz = len(b.M) - 1
    b.loft([ring(.955, .032), ring(.88, .05), ring(.79, .07), ring(.70, .082)], wz, rw, 9, -.42, .30, form=zacken(3, .05, 2))
    for s in (1, -1): b.loft([ring(.96, .034), ring(.9, .06), ring(.84, .066)], rot, rw, 8, s * .55, s * 1.15); tasche(b, s * (rx + .062) * .93, y - .06, .9, leder, rot, gold, (.045, .028, .05))
    # Umhang mit Mond
    def mond(col, h, P, u, v, s):
        X, Z = P[:, 0], P[:, 2] - .62; r = np.hypot(X, Z); mo = (r < .105) & (np.hypot(X - .035, Z - .012) > .082); st = (np.abs(X - .03) + np.abs(Z - .005) * 1.2 < .022); d = np.abs(X) * 9 + np.abs(np.abs(Z) - .16) < .035; k = mo | st | d | (v > .95) | (u < .02) | (u > .98); g = np.clip(1.15 - v * .1, 0, 2)
        for i in range(12): a = i * pi / 6 + .26; k = k | (np.hypot(X - math.cos(a) * .135, Z - math.sin(a) * .135) < .007)
        rn = np.sin(X * 91) * np.sin(P[:, 2] * 77); k = k | (rn > .985); return np.where(k[:, None], np.array([.95, .78, .42]), col * (1.25 - .5 * v)[:, None]), h + k * .3
    um = b.mat('#3563b8', mal=mond); innen = b.mat('#5a93dd')
    C = lambda z, a, t, yy: ((0, yy, z), a, t)
    b.loft([C(1.42, .13, .07, .05), C(1.36, .17, .1, .055), C(1.2, .185, .125, .05), C(1.0, .22, .16, .05), C(.75, .29, .2, .06), C(.5, .37, .24, .08), C(.3, .43, .27, .1)], um, umw(b), 40, pi * .56, pi * 1.44, form=zacken(16, .09, 6), dick=innen)
    b.loft([((0, .038, 1.465), .062, .058), ((0, .035, 1.44), .075, .072), ((0, .03, 1.425), .1, .085)], blau, {'neck': .4, 'chest': .6}, 22); b.ring((0, -.03, 1.45), .014, .004, gold, 'neck')
    b.loft([((s_ * .111, .05, .70), .083, .088) for s_ in (1,)] and [((-.111, .046, z), q, q * 1.02) for z, q in ((.712, .078), (.708, .083), (.692, .082), (.688, .077))], leder, 'rightLeg', 18)
    haarkappe(b, haar, .62); straehnen(b, haar, 1.02, 17, 3, .40, .032, .03); pony(b, haar, 8, .95, 5, .021, .012, .72, 1.35)
    for s in (1, -1): bluete(b, (s * (b.hr[0] + .022), b.hc[1] - .01, b.hc[2] + .055), lila, stein, .021, 6, 'head', s)
    stab(b, dunkel, gold, stein, 0)
    return b

def frau(B, kopf, haut, augen, haar): b = B.Bau('w'); b.kopf = kopf; return b, gemeinsam(b, haut, augen, haar)
def lyra(B):
    b, HB = frau(B, 1.28, '#f7d3ba', '#8a4fd0', '#b05f8c')
    haar = b.mat('#ec86b8', 'haar'); weiss = b.mat('#f2ece6'); lila = b.mat('#6d35a6'); mieder = b.mat('#3a3158', 'leder'); leg = b.mat('#4a3f63'); leder = b.mat('#5c3a26', 'leder'); dunkel = b.mat('#3a2620', 'leder'); gold = b.mat('#cf9742', 'metall'); stein = b.mat('#a96bff', 'leucht'); sohle = b.mat('#241a16', 'leder'); mw = b.mat('#f2ece6', mal=saum(.035, .955)); lr = b.mat('#7a3fb8', mal=saum(None, .9))
    J = b.J
    def zone(P):
        x, z = np.abs(P[:, 0]), P[:, 2]; m = np.full(len(P), -1); o = np.zeros(len(P)); t = (x < .185) & (z > .98) & (z < 1.36 + .3 * np.maximum(0, x - .03)); m[t] = mieder; o[t] = .013; m[t & (z > 1.345 + .3 * np.maximum(0, x - .03))] = gold; m[t & (np.abs(x - .055) < .004)] = gold; q = (x < .22) & (z > .5) & (z <= 1.0); m[q] = leg; o[q] = .006; q = (z <= .5) & (z > .375); m[q] = leg; o[q] = .004; f = z <= .375; m[f] = dunkel; o[f] = -.012; g = (x > J['leftWrist'][0] - .02) & (x < J['leftWrist'][0] + .10) & (z > 1.2); m[g] = dunkel; o[g] = .003; return m, o
    b.koerper(*HB, zone); aermel(b, weiss, .062, .092, -.17, .17, .05, gold); armschiene(b, dunkel, gold, .16); schulter(b, weiss, gold, .084, 2, stein); stiefel(b, dunkel, (leder, gold), sohle, .37)
    guertel(b, 1.03, leder, gold, stein, .036, .026); y, rx, ry = b.schnitt(.93); ring = lambda z, f: ((0, y + .005, z), rx + f, ry + f)
    b.loft([ring(.99, .02), ring(.9, .036), ring(.8, .06), ring(.69, .085)], lr, rockw(.97, .72, .7), 44, form=zacken(12, .03, 4)); b.M.append(dict(b.M[weiss], mal=saum(.07, .95))); b.loft([ring(1.0, .03), ring(.88, .05), ring(.72, .085), ring(.56, .1)], len(b.M) - 1, rockw(.97, .66, .75), 9, -.34, .34, form=zacken(3, .05, 2)); b.M.append(dict(b.M[weiss], mal=saum(.12, .93)))
    mantel(b, mw, lila, .30, .30, 1.15, 1.05, 14, .11, .04)
    # Mantelteil am Oberkörper: Rücken und offene Vorderkanten
    b.loft([b.rumpfring(1.40, .012), b.rumpfring(1.32, .032), b.rumpfring(1.2, .036), b.rumpfring(1.05, .04)], b.mat('#f2ece6', mal=saum(.04, 2)), lambda P: (lambda k: {'chest': k, 'spine': 1 - k})(ss(1.08, 1.28, P[:, 2])), 34, pi * .27, pi * 1.73, dick=lila)
    kragen(b, weiss, .09, .07, .2, lila); b.ring((0, -.03, 1.45), .012, .004, gold, 'neck'); b.kugel((0, -.035, 1.45), .009, stein, 'neck', 8, 5)
    haarkappe(b, haar, .62); straehnen(b, haar, .96, 18, 8, .40, .032, .038); pony(b, haar, 8, .95, 9, .021, -.012, .72, 1.35)
    for s in (1, -1): bluete(b, (s * (b.hr[0] + .03), b.hc[1] - .01, b.hc[2] + .055), lila, stein, .022, 6, 'head', s); [b.rohr([(s * (b.hr[0] + .02), b.hc[1], b.hc[2] + .06), (s * (b.hr[0] + .045), b.hc[1] + .01 + k * .015, b.hc[2] + .085), (s * (b.hr[0] + .05), b.hc[1] + .02 + k * .02, b.hc[2] + .125 - k * .012)], lambda v: .008 * (1 - v) + .001, gold, 'head', 5, 7, .5) for k in (0, 1)]
    stab(b, leder, gold, stein, 2)
    return b
def nia(B):
    b, HB = frau(B, 1.32, '#f4cba8', '#4f9a4a', '#3c6a34')
    haar = b.mat('#5fa04a', 'haar'); creme = b.mat('#efe3c8'); gruen = b.mat('#5c7a35'); gruend = b.mat('#3f5a2b', 'leder'); leder = b.mat('#6e4526', 'leder'); dunkel = b.mat('#4a3020', 'leder'); gold = b.mat('#c08c3e', 'metall'); stein = b.mat('#58d8ff', 'leucht'); blatt = b.mat('#7cb84a'); rosa = b.mat('#e88ab8'); sohle = b.mat('#2a1d15', 'leder'); J = b.J
    def zone(P):
        x, z = np.abs(P[:, 0]), P[:, 2]; m = np.full(len(P), -1); o = np.zeros(len(P)); t = (x < .185) & (z > .98) & (z < 1.385 + .25 * np.maximum(0, x - .05)); m[t] = creme; o[t] = .013; k = (x < .19) & (z > .99) & (z < 1.17 + .02 * np.cos(x * 30)); m[k] = gruend; o[k] = .018; m[k & (z > 1.158 + .02 * np.cos(x * 30))] = gold; v = t & (x > .075) & (z >= 1.17); m[v] = gruen; m[t & (np.abs(x - .075) < .005) & (z > 1.17)] = gold; h = (z > .8) & (z <= 1.0) & (x < .25); m[h] = gruend; o[h] = .01; f = z < .375; m[f] = dunkel; o[f] = -.012; q = (z > .375) & (z < .62) & (P[:, 0] > 0); m[q] = dunkel; m[q & (z > .608)] = gold; return m, o
    b.koerper(*HB, zone); aermel(b, creme, .066, .074, -.17, -.02, .07, gruen); armschiene(b, gruend, gold, .06, .0, (.056, .044)); schulter(b, gruen, gold, .076, 1); stiefel(b, dunkel, (leder, gold), sohle, .37)
    guertel(b, 1.02, leder, gold, stein, .036, .024); y, rx, ry = b.schnitt(.93); ring = lambda z, f: ((0, y + .005, z), rx + f, ry + f); gs = b.mat('#6a8a3c', mal=saum(None, .93))
    b.loft([ring(.99, .022), ring(.9, .04), ring(.82, .06), ring(.745, .08)], gs, rockw(.95, .74, .7), 44, form=zacken(12, .03, 4)); b.M.append(dict(b.M[creme], mal=saum(.08, .92))); b.loft([ring(.99, .03), ring(.88, .052), ring(.765, .084)], len(b.M) - 1, rockw(.95, .74, .7), 8, .05, .75, form=zacken(3, .04, 2))
    for s in (1, -1): tasche(b, s * (rx + .062) * .93, y - .05, .9, leder, dunkel, gold, (.04, .026, .045))
    mantel(b, b.mat('#54743a', mal=saum(None, .95, np.array([.75, .8, .45]))), b.mat('#a9b87a'), .42, .62, .9, 1.02, 9, .16, .032, 3)
    b.loft([((-.111, .046, z), q, q * 1.02) for z, q in ((.712, .078), (.708, .083), (.692, .082), (.688, .077))], leder, 'rightLeg', 18); riemen(b, leder, (-.12, 1.4), (.13, 1.08), gold, .013)
    haarkappe(b, haar, .62); straehnen(b, haar, 1.08, 17, 12, .40, .032, .03); pony(b, haar, 9, .8, 15, .022, .015, .5, 1.3)
    for s in (1, -1): [b.kugel((s * (b.hr[0] + .022 - .004 * k), b.hc[1] - .02 + .03 * k, b.hc[2] + .06 + .016 * k), (.007, .03, .014), blatt, 'head', 8, 5, rot=(-.9 + .5 * k, (1, 0, 0))) for k in range(3)]
    bluete(b, (-(b.hr[0] + .03), b.hc[1] - .03, b.hc[2] + .05), rosa, gold, .02, 5, 'head', -1); stab(b, b.mat('#8a5a34', 'leder'), gold, stein, 1); return b
def rovan(B):
    b = B.Bau('m'); b.kopf = 1.2; HB = gemeinsam(b, '#e8b48e', '#7a4a26', '#3a2417', .45); J = b.J
    haar = b.mat('#6a4128', 'haar'); blau = b.mat('#3f6fae', 'leder'); nacht = b.mat('#27304a'); hose = b.mat('#2b2d38'); leder = b.mat('#6e4526', 'leder'); dunkel = b.mat('#35251d', 'leder'); gold = b.mat('#b98440', 'metall'); stein = b.mat('#58b8ff', 'leucht'); futter = b.mat('#cbbfa8'); sohle = b.mat('#201713', 'leder'); stahl = b.mat('#6f7f98', 'metall')
    def zone(P):
        x, z = np.abs(P[:, 0]), P[:, 2]; m = np.full(len(P), -1); o = np.zeros(len(P)); t = (x < .24) & (z > .98) & (z < 1.56); m[t] = nacht; o[t] = .014; k = t & (z > 1.08) & (z < 1.44) & (x < .15 - .05 * np.abs(z - 1.3)); m[k] = blau; e = k & ((x > .142 - .05 * np.abs(z - 1.3)) | (z > 1.43) | (np.abs(x) < .004)); m[e] = gold; a = (x >= .24) & (x < .40) & (z > 1.3); m[a] = blau; o[a] = .012; m[a & (x > .388)] = gold; h = (z <= 1.0) & (z > .4) & (x < .26); m[h] = hose; o[h] = .014; f = z < .4; m[f] = dunkel; o[f] = -.01; g = (x > J['leftWrist'][0] - .02) & (x < J['leftWrist'][0] + .11) & (z > 1.2); m[g] = dunkel; o[g] = .003; return m, o
    b.koerper(*HB, zone, glatt=8, auf=.002, gr=(1.12, 1.25), kinn=.05, brau=-.12); armschiene(b, dunkel, gold, .05, .0, (.062, .05)); schulter(b, blau, gold, .1, 3, stein); stiefel(b, dunkel, (leder, gold), sohle, .40, .076)
    for w, s in (('left', 1), ('right', -1)): k = J[w + 'Knee']; b.kugel((k[0], k[1] - .062, k[2] + .01), (.05, .03, .062), leder, {w + 'Knee': .5, w + 'Leg': .5}, 12, 7); b.ring((k[0], k[1] - .088, k[2] + .01), .024, .005, gold, {w + 'Knee': .5, w + 'Leg': .5})
    guertel(b, 1.05, leder, gold, stein, .034, .028); riemen(b, leder, (-.15, 1.47), (.15, 1.1), gold); riemen(b, leder, (.15, 1.47), (-.15, 1.1)); y, rx, ry = b.schnitt(.93)
    for s in (1, -1): tasche(b, s * (rx + .05) * .93, y - .05, .95, leder, dunkel, gold, (.045, .028, .05))
    mantel(b, b.mat('#3b679f', mal=saum(.05, .95)), futter, .36, .27, 1.0, 1.05, 12, .10, .034); kragen(b, nacht, .098, .13, .14, blau, .035, 1.51); haarkappe(b, haar, .5, -.05, -.75, .012); stachelhaar(b, haar, 120, .08, 4, .025, -.55, .3); schwert(b, b.mat('#b9c6d6', 'metall'), gold, dunkel, stein); return b
def prof(B):
    b = B.Bau('m'); b.kopf = 1.2; HB = gemeinsam(b, '#e6b592', '#5a88a8', '#e8e6e2', .75); J = b.J
    haar = b.mat('#efedea', 'haar'); mantelm = b.mat('#eee4cf'); weste = b.mat('#3a3430', 'leder'); hemd = b.mat('#f0ece4'); hose = b.mat('#35405a'); leder = b.mat('#7a4d2a', 'leder'); dunkel = b.mat('#35251d', 'leder'); gold = b.mat('#b98440', 'metall'); stein = b.mat('#58c8ff', 'leucht'); sohle = b.mat('#201713', 'leder'); futter = b.mat('#c9b48e'); blau = b.mat('#3d7fae')
    def zone(P):
        x, z = np.abs(P[:, 0]), P[:, 2]; m = np.full(len(P), -1); o = np.zeros(len(P)); t = (x < .24) & (z > .98) & (z < 1.56); m[t] = weste; o[t] = .014; v = t & (z > 1.3) & (x < (z - 1.3) * .35); m[v] = hemd; m[t & (np.abs(x - (z - 1.3) * .35) < .004) & (z > 1.3)] = gold; m[t & (x < .008) & (z < 1.28) & (np.sin(z * 90) > .6)] = gold; h = (z <= 1.0) & (z > .4) & (x < .26); m[h] = hose; o[h] = .014; f = z < .4; m[f] = dunkel; o[f] = -.01; g = (x > J['leftWrist'][0] - .02) & (x < J['leftWrist'][0] + .11) & (z > 1.2); m[g] = dunkel; o[g] = .003; return m, o
    b.koerper(*HB, zone, glatt=16, auf=.001, gr=(1.1, 1.18), kinn=.0, brau=-.05); aermel(b, mantelm, .08, .078, -.21, .13, .05, gold); armschiene(b, dunkel, gold, .11, .0, (.06, .05)); schulter(b, leder, gold, .102, 1, stein); stiefel(b, dunkel, (leder, gold), sohle, .40, .076)
    k2 = lambda P: (lambda k: {'chest': k, 'spine': 1 - k})(ss(1.08, 1.28, P[:, 2]))
    b.loft([b.rumpfring(1.47, .014), b.rumpfring(1.36, .036), b.rumpfring(1.2, .04), b.rumpfring(1.05, .044)], b.mat('#eee4cf', mal=saum(.035, 2)), k2, 34, pi * .24, pi * 1.76, dick=futter); mantel(b, b.mat('#eee4cf', mal=saum(.03, .96)), futter, .34, .24, 1.0, 1.08, 10, .02, .044)
    for i in range(6): [b.kugel((s * (.16 + i * .008), -.118 - i * .017, .96 - i * .085), (.011, .008, .016), stein, rockw(1.02, .78, .72), 8, 5) for s in (1, -1)] if 0 else None
    guertel(b, 1.06, leder, gold, stein, .05, .028); riemen(b, leder, (-.16, 1.46), (.14, 1.12), gold); y, rx, ry = b.schnitt(.93)
    for s in (1, -1): tasche(b, s * (rx + .07) * .93, y - .05, .96, leder, dunkel, gold, (.05, .032, .055))
    kragen(b, mantelm, .1, .08, .2, futter, .035, 1.5)
    # Rückengerät: Messinggehäuse mit leuchtendem Fenster
    yb = b.schnitt(1.3)[2] + b.schnitt(1.3)[0] + .1; b.kugel((0, yb, 1.28), (.15, .085, .17), leder, 'chest', 20, 10); b.ring((0, yb + .062, 1.28), .105, .016, gold, 'chest', seg=26); b.kugel((0, yb + .055, 1.28), (.098, .03, .098), stein, 'chest', 18, 7)
    for i in range(3): a = i * pi / 3; b.rohr([(math.cos(a) * .1, yb + .083, 1.28 + math.sin(a) * .1), (0, yb + .092, 1.28), (-math.cos(a) * .1, yb + .083, 1.28 - math.sin(a) * .1)], .008, gold, 'chest', 6, 5)
    for s in (1, -1): b.rohr([(s * .17, yb - .02, 1.1), (s * .17, yb - .02, 1.25), (s * .17, yb - .02, 1.42)], .036, dunkel, 'chest', 12, 6); b.kugel((s * .17, yb - .02, 1.43), (.034, .034, .03), gold, 'chest', 12, 7); b.kugel((s * .17, yb - .02, 1.1), (.034, .034, .03), gold, 'chest', 12, 7)
    # Haare, Bart, Schutzbrille
    haarkappe(b, haar, .55, -.05, -.75, .012); stachelhaar(b, haar, 85, .07, 7, .019, -.6, .15); c, r = b.hc, b.hr; mz = c[2] - r[2] * .52; rg = np.random.default_rng(3); yf = lambda x: b.bP[(np.abs(b.bP[:, 0] - x) < .008) & (np.abs(b.bP[:, 2] - (mz - .03)) < .012)][:, 1].min()
    for L in range(3):
        for t in np.linspace(-1, 1, 13 - L * 2):
            x = t * (.068 - L * .012); y0 = c[1] - r[1] * math.sqrt(max(.05, 1 - (t * .93) ** 2)) * (.9 if abs(t) > .3 else .93); z0 = mz + .035 * abs(t) ** 1.5 * 2 - .012 - L * .014 * (1 - abs(t)); l = (.085 - .04 * abs(t)) * rg.uniform(.85, 1.15); b.rohr([(x, y0 + .008, z0 + .008), (x * 1.06, y0 - .012, z0 - l * .3), (x * .95, y0 - .01, z0 - l * .7), (x * .6 + rg.uniform(-.006, .006), y0 + .002, z0 - l)], lambda v: .0135 * (1 - v) ** .6 + .001, haar, 'head', 6, 8, .6, (x, -.1, 0))
    for s in (1, -1):
        for k in range(3): b.rohr([(s * .003, yf(0) - .006, mz + .024 - k * .004), (s * .022, yf(.02) - .009, mz + .022 - k * .006), (s * (.047 + k * .003), yf(.04) - .004, mz + .004 - k * .008)], lambda v: .009 * math.sin(pi * min(1, .25 + v * .75)) + .001, haar, 'head', 6, 8, .7, (0, -1, .2))
    gz = c[2] + r[2] * .56; b.loft([((0, c[1], gz + d), r[0] + o, r[1] + o) for d, o in ((-.014, .012), (-.012, .02), (.012, .02), (.014, .012))], dunkel, 'head', 28)
    for s in (1, -1): q = (s * .037, c[1] - r[1] - .022, gz); b.ring(q, .029, .009, gold, 'head'); b.kugel(q, (.026, .012, .026), stein, 'head', 14, 7)
    stab(b, b.mat('#8d99a8', 'metall'), gold, stein, 2)
    return b
