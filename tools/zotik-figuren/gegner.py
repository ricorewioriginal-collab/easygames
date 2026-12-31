"""Gegner der Märchenwelten: gleicher Baukasten und gleiches Gerüst wie Gefährten und Dorfleute, im Spiel je Welt eingefärbt (Farbmaske, vfig.js).
Töne: 1 Augen/Glut (hell), 2 Haar/Stroh, 3 Panzer/Hauptfarbe, 4 Stoff, 5 Beine, 6 Borte. Gesicht liegt im Dunkeln, die Augen leuchten."""
from volk import *
def schatten(B, farben, kopf=1.2):   # Körper mit dunklem Gesicht, glimmende Augen als eigene Teile
    b, HB, T = start(B, 'm', kopf, farben); b.M[HB[0]].update(color=B.lin('#15101c'), pal=0); b.nacht = b.mat('#0d0a14', 'glatt'); b.glut = T(1, 'glatt', '#ffffff'); b.stahl = T(3, 'metall', '#e8ecf4'); b.kante = T(6, 'metall', '#f0f0f0'); return b, HB
def augen(b, z=.06, x=.042, gr=(.019, .012, .012), schraeg=.35, y=.004):
    c, r = b.hc, b.hr
    for s in (1, -1): b.kugel((s * x, c[1] - r[1] - y, c[2] + r[2] * z), gr, b.glut, 'head', 10, 6, rot=(-s * schraeg, (0, 1, 0)))
def herz(b, m, c, q, w, dick=.012, kopf=1, seg=36):   # gewölbtes Herz, von vorn und hinten sichtbar
    t = np.linspace(0, 2 * pi, seg, endpoint=False); X = np.sin(t) ** 3; Z = (13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)) / 16 * kopf; c = np.array(c, float); P = []; F = []
    for f, y in ((0, -1.), (.6, -.85), (1, 0), (.6, .85), (0, 1.)): P += [c + [x * q * f, y * dick, z * q * f] for x, z in zip(X, Z)]
    for k in range(4):
        for i in range(seg): j = (i + 1) % seg; A, B_, C, D = k * seg + i, k * seg + j, (k + 1) * seg + i, (k + 1) * seg + j; F += [(A, B_, C), (B_, D, C)]
    P = np.array(P); F = np.array(F); n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    if (n * (P[F].mean(1) - c)).sum() < 0: F = F[:, ::-1]
    b.add(P, F, b.w(P, w), m)
def horn(b, m, p, r=.022, w='head'): b.rohr(p, lambda v: r * (1 - v) ** .8 + .001, m, w, 9, 12)
def panzer(b, stark=1.):   # Brustpanzer mit Grat, Schulterplatten, Arm- und Beinschienen
    y, rx, ry = b.schnitt(1.3); k2 = lambda P: (lambda k: {'chest': k, 'spine': 1 - k})(ss(1.08, 1.28, P[:, 2]))
    b.loft([b.rumpfring(z, f * stark) for z, f in ((1.5, .012), (1.44, .034), (1.34, .046), (1.22, .036), (1.14, .03), (1.13, .02))], b.stahl, k2, 36, form=lambda a, v: (1 + .10 * np.exp(-(np.minimum(a, 2 * pi - a) / .28) ** 2), 0), dick=b.kante)
    for i, z in enumerate((1.12, 1.06, 1.0)): b.loft([b.rumpfring(z + d, .026 + .008 * i + e) for d, e in ((.03, -.006), (.026, .006), (-.03, .012), (-.034, .0))], b.stahl if i % 2 else b.kante, 'spine' if i < 2 else 'hips', 30)
    schulter(b, b.stahl, b.kante, .125 * stark, 3); armschiene(b, b.stahl, b.kante, .11, -.01, (.07, .056))
    for w in ('left', 'right'):
        k, a, l = b.J[w + 'Knee'], b.J[w + 'Ankle'], b.J[w + 'Leg']; b.kugel((k[0], k[1] - .055, k[2] + .01), (.062, .045, .078), b.kante, {w + 'Knee': .5, w + 'Leg': .5}, 14, 8)
        b.loft([((k[0] + (a[0] - k[0]) * t, k[1] + (a[1] - k[1]) * t - .004, k[2] + (a[2] - k[2]) * t), q, q * 1.08) for t, q in ((.1, .066), (.35, .078), (.8, .064), (.97, .078))], b.stahl, w + 'Knee', 18, dick=b.kante); m = (l + k) / 2; b.loft([((m[0], m[1] - .012, m[2] + d), q, q * 1.05) for d, q in ((.1, .096), (.0, .094), (-.1, .08))], b.stahl, w + 'Leg', 18, dick=b.kante)
def helm(b, hoch=1.1):   # geschlossener Helm mit Sehschlitz
    c, r = b.hc, b.hr; R = lambda z, q, y=0: ((0, c[1] + y, c[2] + r[2] * z), (r[0] + .034) * q, (r[1] + .04) * q); nase = lambda a, v: (1 + .13 * np.exp(-(np.minimum(a, 2 * pi - a) / .32) ** 2), 0)
    b.loft([R(-1.12, .74), R(-.8, .92), R(-.3, 1.03), R(.0, 1.05)], b.stahl, 'head', 40, form=nase, dick=b.kante); b.loft([R(-.02, .97), R(.2, .97)], b.nacht, 'head', 32)
    b.loft([R(.19, 1.09), R(.3, 1.08), R(.62, .98), R(.9, .72), R(hoch - .02, .32), R(hoch, .02)], b.stahl, 'head', 40, form=lambda a, v: (1 + .12 * np.exp(-(np.minimum(a, 2 * pi - a) / .3) ** 2) * (1 - v), 0), dick=b.kante); b.loft([R(.17, 1.12), R(.18, 1.15), R(.26, 1.14), R(.27, 1.1)], b.kante, 'head', 40, form=nase)
    for i in range(3): [b.kugel((s * (.03 + .017 * i), c[1] - (r[1] + .04) * 1.0 * math.sqrt(1 - ((.03 + .017 * i) / (r[0] + .034)) ** 2) * (1.1 - .035 * i) + .002, c[2] - r[2] * .45), (.0045, .008, .018), b.nacht, 'head', 6, 4) for s in (1, -1)]
    augen(b, .09, .045, (.024, .010, .011), .22, .022)
def klinge(b, u, v, m, w_=.15, art='axt'):   # Blatt am Stangenende: Axt (halbrund) oder Sense (Bogen)
    q, F = griff(b, .16); w = 'rightWrist'; T = lambda *p, r, n=12, flach=.16: b.rohr([q(*x) for x in p], r, m, w, 6, n, flach, F)
    if art == 'axt': T((u - .02, v * .02), (u - .01, v * .1), (u, v * w_), r=lambda t: .045 + .085 * t ** 1.6 - .07 * max(0, t - .9) * 10); T((u, -v * .015), (u, -v * .1), r=lambda t: .03 * (1 - t) + .002)
    else: T((u - .02, 0), (u + .05, v * .12), (u + .04, v * .32), (u - .08, v * .52), (u - .2, v * .6), r=lambda t: .045 * (1 - t) ** .6 + .002, n=18)
def schaft(b, m, m2, lang): 
    q, F = griff(b, .16); w = 'rightWrist'; b.rohr([q(lang[0], 0), q(0, .004), q(lang[1], 0)], .0145, m, w, 8, 8, 1, F); [b.rohr([q(u - .02, 0), q(u + .02, 0)], .021, m2, w, 9, 4, 1, F) for u in (lang[0], -.1, .1, lang[1] - .02)]
def vg_ritter(B):   # Schattenritter: volle Platte, gehörnter Helm, zerrissener Umhang
    b, HB = schatten(B, ['#ff4a3a', '#c02a3a', '#4a4a66', '#5a1a2a', '#22222e', '#c89a4a']); b.koerper(*HB, zone_m(b, b.unter, b.hose, b.dunkel, 1.56, arm=b.unter, aermellos=.6), glatt=6, **M_); schuhe(b, .3, .07); panzer(b); helm(b); c, r = b.hc, b.hr
    for s in (1, -1): horn(b, b.kante, [(s * r[0] * .95, c[1], c[2] + r[2] * .55), (s * (r[0] + .08), c[1] - .01, c[2] + r[2] * .75), (s * (r[0] + .115), c[1] - .02, c[2] + r[2] * 1.3), (s * (r[0] + .075), c[1] - .05, c[2] + r[2] * 1.85)], .03)
    for s, w in ((1, 'left'), (-1, 'right')): J = b.J[w + 'Arm']; [horn(b, b.kante, [(J[0] + s * (.0 + .035 * i), J[1], J[2] + .09 - .012 * i), (J[0] + s * (.03 + .045 * i), J[1], J[2] + .19 - .02 * i)], .02, w + 'Arm') for i in range(2)]
    rock(b, b.unter, .56, .7, 1.03, b.borte, 40, .03, .034); cape(b, b.unter, b.nacht, .28, .9); b.kugel((0, b.schnitt(1.34)[0] - b.schnitt(1.34)[2] - .062, 1.34), (.026, .014, .034), b.glut, 'chest', 10, 7); schwert(b, b.mat('#c4ccd8', 'metall'), b.kante, b.leder, b.glut, 1.12); return b
def vg_kopflos(B):   # Kopfloser Reiter: hoher Kragen, Flamme statt Kopf, langer Reitermantel, Kürbislaterne am Gürtel
    b, HB = schatten(B, ['#ff9a2a', '#ff7a1a', '#2a2a3a', '#5a1a1a', '#1c1c26', '#b08a4a'], 1.0); b.koerper(*HB, zone_m(b, b.unter, b.hose, b.dunkel, 1.56, arm=b.top, aermellos=.6), glatt=6, **M_); J = b.J['neck']; k = b.P; nk = np.concatenate(b.P); weg = J[2] + .045
    for i in range(len(b.P)): h = b.P[i][:, 2] > weg; b.P[i][h] = np.array([0, J[1], weg]) + (b.P[i][h] - [0, J[1], weg]) * [.3, .3, .01]   # Kopf einziehen
    schuhe(b, .34, .078); panzer(b, .9); mantel(b, b.top, b.nacht, .3, .3, 1.1, 1.04, 14, .03, .045); cape(b, b.top, b.unter, .22, 1.); b.loft([((0, .03, 1.46), .11, .10), ((0, .035, 1.53), .125, .12), ((0, .05, 1.63), .17, .165), ((0, .05, 1.635), .16, .155)], b.top, 'chest', 30, pi * .22, pi * 1.78, dick=b.borte)
    fl = b.mat('#ffb030', 'leucht'); f2 = b.mat('#fff0a0', 'leucht'); rn = np.random.default_rng(2)
    for i in range(9): a = i * 2 * pi / 9; q = .055 + .02 * (i % 2); h = .2 + .1 * rn.random(); b.rohr([(math.sin(a) * .03, .03 + math.cos(a) * .03, 1.5), (math.sin(a) * q, .03 + math.cos(a) * q, 1.6), (math.sin(a + .5) * q * .8, .03 + math.cos(a + .5) * q * .8, 1.6 + h * .6), (math.sin(a + 1) * .02, .05, 1.6 + h)], lambda v: .036 * math.sin(pi * (.2 + .8 * v)) + .001, b.haar if i % 2 else fl, 'head', 8, 12)
    b.kugel((0, .03, 1.62), (.045, .045, .09), f2, 'head', 12, 9); guertel(b, 1.04, b.leder, b.gold, b.gold, .045, .03); y, rx, ry = b.schnitt(.95); p = np.array([rx + .13, y - .05, .84]); ko = b.mat('#e0701a', 'stoff')
    for i in range(8): a = i * pi / 4; b.kugel(p + [math.sin(a) * .035, math.cos(a) * .035, 0], (.042, .042, .06), ko, 'hips', 10, 7)
    for s in (1, -1): b.kugel(p + [s * .026, -.074, .018], (.013, .008, .012), f2, 'hips', 6, 4)
    b.kugel(p + [0, -.076, -.02], (.034, .008, .009), f2, 'hips', 8, 4); schwert(b, b.mat('#c4ccd8', 'metall'), b.kante, b.leder, b.haar, 1.05); return b
def vg_karte(B):   # Kartensoldat: Spielkarte als Harnisch, Helm mit Herzspitze
    b, HB = schatten(B, ['#ffe070', '#ffffff', '#d82a3a', '#f4f0e6', '#1a1a24', '#d8b050']); w_ = b.mat('#f6f1e4', 'glatt'); b.koerper(*HB, zone_m(b, b.top, b.hose, b.dunkel, 1.56, arm=b.hose, aermellos=.6), glatt=6, **M_)
    k2 = 'chest'   # Karte bleibt steif, sonst rutscht das Herz beim Beugen in die Karte
    for y, s in ((-.185, -1), (.215, 1)):
        b.kasten((0, y, 1.14), (.31, .012, .42), b.borte, k2, rund=.18); b.kasten((0, y + s * .006, 1.14), (.29, .012, .40), w_, k2, rund=.18); g = y + s * .02
        herz(b, b.top, (0, g, 1.15), .125, k2); herz(b, b.top, (-.215, g, 1.44), .036, k2); herz(b, b.top, (.215, g, .84), .036, k2, kopf=-1)
    schulter(b, b.top, b.borte, .1, 2); armschiene(b, b.top, b.borte, .1, .0, (.062, .05)); schuhe(b, .4, .076); helm(b, 1.0); c, r = b.hc, b.hr; z = c[2] + r[2] * 1.28; b.rohr([(0, c[1], c[2] + r[2] * .95), (0, c[1], z)], .012, b.kante, 'head', 8, 5)
    herz(b, b.top, (0, c[1], z + .04), .062, 'head', .03); schaft(b, b.leder, b.borte, (-.7, .95)); ei = b.mat('#c4ccd8', 'metall'); klinge(b, .72, 1, ei, .15); q, F = griff(b, .16); b.rohr([q(.94, 0), q(1.0, 0), q(1.2, 0)], lambda v: .034 * min(v / .3, (1 - v) / .7) + .001, ei, 'rightWrist', 6, 9, .4, F); return b
def vg_marionette(B):   # Holzpuppe: Holzkopf mit langer Nase, Gelenkkugeln, Spitzhut, Weste
    b, HB = schatten(B, ['#ffd040', '#6a3a1c', '#c83a2a', '#e8dcc0', '#3a5a3a', '#d8b050'], 1.3); hz = b.mat('#b9854e', 'leder'); dz = b.mat('#7c5230', 'leder'); b.M[HB[0]].update(color=B.lin('#c08c54'), kind='leder'); b.koerper(*HB, zone_m(b, b.unter, b.hose, b.dunkel, arm=b.unter, aermellos=.40), glatt=16, **M_); c, r = b.hc, b.hr
    b.kugel(c + [0, 0, 0], (r[0] + .012, r[1] + .014, r[2] * 1.02), hz, 'head', 26, 18); b.loft([((0, c[1], c[2] - r[2] * .46), r[0] * .94, r[1] * 1.0), ((0, c[1], c[2] - r[2] * .5), r[0] * .97, r[1] * 1.05), ((0, c[1], c[2] - r[2] * 1.02), r[0] * .62, r[1] * .74)], dz, 'head', 26); b.rohr([(0, c[1] - r[1], c[2] - r[2] * .1), (0, c[1] - r[1] - .15, c[2] - r[2] * .02)], lambda v: .017 - .008 * v, hz, 'head', 10, 8); b.kugel((0, c[1] - r[1] - .15, c[2] - r[2] * .02), .012, b.borte, 'head', 8, 6)
    for s in (1, -1): b.ring((s * .045, c[1] - r[1] - .004, c[2] + r[2] * .16), .024, .006, dz, 'head'); b.kugel((s * .045, c[1] - r[1] - .002, c[2] + r[2] * .16), (.022, .010, .022), b.nacht, 'head', 12, 7); b.kugel((s * .045, c[1] - r[1] - .012, c[2] + r[2] * .16), (.010, .006, .010), b.glut, 'head', 8, 5); b.kugel((s * .062, c[1] - r[1] * .93, c[2] - r[2] * .26), (.018, .008, .014), b.mat('#d8584a', 'glatt'), 'head', 8, 5)
    for w in ('left', 'right'):
        s = 1 if w == 'left' else -1; b.kugel(b.J[w + 'Elbow'], .058, dz, {w + 'Elbow': .5, w + 'Arm': .5}, 14, 9); k = b.J[w + 'Knee']; b.kugel(k + [0, -.01, 0], .082, dz, {w + 'Knee': .5, w + 'Leg': .5}, 14, 9); b.kugel(b.J[w + 'Wrist'] + [-s * .012, 0, 0], .042, dz, w + 'Elbow', 12, 8)
    k2 = lambda P: (lambda k: {'chest': k, 'spine': 1 - k})(ss(1.08, 1.28, P[:, 2])); b.loft([b.rumpfring(z, f) for z, f in ((1.46, .012), (1.36, .032), (1.2, .034), (1.05, .036))], b.top, k2, 32, pi * .2, pi * 1.8, dick=b.borte); [b.kugel((s * .045, b.schnitt(1.44)[0] - b.schnitt(1.44)[2] - .016, 1.45), (.05, .018, .032), b.top, 'chest', 10, 6) for s in (1, -1)]; b.kugel((0, b.schnitt(1.44)[0] - b.schnitt(1.44)[2] - .026, 1.45), .017, b.gold, 'chest', 8, 6)
    guertel(b, 1.05, b.leder, b.gold, b.gold, .034, .024); schuhe(b, .2, .06); hut(b, b.hose, b.borte, .05, .1, .44, .34, .1); schaft(b, b.mat('#7c5230', 'leder'), b.borte, (-.12, .3)); q, F = griff(b, .16); b.rohr([q(.26, 0), q(.36, 0), q(.6, 0), q(.68, 0)], lambda v: .03 + .05 * math.sin(pi * min(1, v * .9 + .1)) ** .6, hz, 'rightWrist', 12, 12, 1, F); [b.rohr([q(u - .012, 0), q(u + .012, 0)], .083, b.kante, 'rightWrist', 14, 4, 1, F) for u in (.4, .54)]; return b
def vg_scheuche(B):   # Strohwächter: Sackgesicht mit genähtem Grinsen, Stroh an Hals, Händen und Füßen, Schlapphut
    b, HB = schatten(B, ['#ffb020', '#d8b050', '#7a4a2a', '#8a3a24', '#3a4456', '#c08a3a'], 1.26); sack = b.mat('#b99a68', 'stoff'); naht = b.mat('#2a1a14', 'leder'); b.koerper(*HB, zone_m(b, b.unter, b.hose, b.hose, arm=b.unter, aermellos=.6), glatt=14, **M_); c, r = b.hc, b.hr
    b.loft([((0, c[1], c[2] + r[2] * z), (r[0] + .02) * q, (r[1] + .024) * q) for z, q in ((-1.1, .55), (-.95, .82), (-.55, 1.02), (0, 1.07), (.5, 1.0), (.9, .7), (1.08, .1))], sack, 'head', 34, form=lambda a, v: (1 + .018 * np.sin(a * 7 + v * 5), 0))
    yv = lambda x: c[1] - (r[1] + .028) * 1.05 * math.sqrt(max(0, 1 - (x / (r[0] + .03)) ** 2)) - .002
    for s in (1, -1): b.rohr([(s * .02, yv(.02), c[2] + .012), (s * .046, yv(.046), c[2] + .05), (s * .072, yv(.072), c[2] + .03), (s * .046, yv(.046), c[2] + .01), (s * .02, yv(.02), c[2] + .012)], .009, b.glut, 'head', 7, 16); b.kugel((s * .046, yv(.046) + .002, c[2] + .026), (.024, .008, .016), b.glut, 'head', 10, 6)
    m = [(x, yv(x) - .001, c[2] - r[2] * .52 + 5.5 * x * x) for x in np.linspace(-.07, .07, 9)]; b.rohr(m, .008, b.glut, 'head', 7, 26)
    for p in m[1:-1]: b.rohr([(p[0], p[1] - .006, p[2] - .018), (p[0], p[1] - .008, p[2] + .018)], .0035, naht, 'head', 5, 4)
    def stroh(p, d, n, l, w, br=.02, seed=1):
        rn = np.random.default_rng(seed); d = np.array(d, float); d /= np.linalg.norm(d); a = np.cross(d, (0, 1, 0) if abs(d[1]) < .9 else (1, 0, 0)); a /= np.linalg.norm(a); e = np.cross(d, a)
        for i in range(n): t = i * 2.4; q = a * math.cos(t) + e * math.sin(t); h = l * (.7 + .5 * rn.random()); b.rohr([p + q * br, p + q * br * 1.6 + d * h * .5, p + q * br * (2.2 + rn.random()) + d * h], lambda v: .009 * (1 - v) + .0015, b.haar, w, 5, 5)
    for w, s in (('left', 1), ('right', -1)): stroh(b.J[w + 'Wrist'] + [-s * .03, 0, 0], (s, 0, -.1), 16, .15, w + 'Wrist', .035, 3); stroh(b.J[w + 'Ankle'] + [0, 0, .06], (0, -.2, -1), 14, .11, w + 'Ankle', .05, 5)
    stroh(np.array([0, .03, 1.52]), (0, 0, -1), 30, .13, 'chest', .085, 7); stroh(np.array([0, c[1], c[2] + r[2] * .55]), (0, .1, -1), 26, .16, 'head', r[0] + .012, 9)
    k2 = lambda P: (lambda k: {'chest': k, 'spine': 1 - k})(ss(1.08, 1.28, P[:, 2])); b.loft([b.rumpfring(z, f) for z, f in ((1.47, .014), (1.36, .036), (1.2, .04), (1.05, .044))], b.top, k2, 34, pi * .16, pi * 1.84, dick=b.unter); mantel(b, b.top, b.unter, .5, .22, .85, 1.07, 16, .05, .046); [b.kasten((x, b.schnitt(z)[0] - b.schnitt(z)[2] - .045, z), (.035, .01, .035), b.borte, 'spine', (.2, (0, 1, 0))) for x, z in ((.135, 1.18), (-.14, 1.3))]
    schuhe(b, .2, .058); guertel(b, 1.05, b.leder, b.gold, b.gold, .03, .05); hut(b, b.top, b.borte, .11, .1, .46, .3, .12); schaft(b, b.mat('#7a5636', 'leder'), b.leder, (-.7, .9)); klinge(b, .88, 1, b.mat('#c4ccd8', 'metall'), .15, 'sense'); return b
def vg_schatten(B):   # Kapuzenschatten (Jäger): Kapuze ohne Gesicht, Pelzkragen, Fetzenumhang
    b, HB = schatten(B, ['#ff5040', '#3a2a4a', '#2a2040', '#3a2a3a', '#18141f', '#8a6ab8']); b.koerper(*HB, zone_m(b, b.unter, b.hose, b.dunkel, 1.56, arm=b.unter, aermellos=.6), glatt=8, **M_); c, r = b.hc, b.hr; b.kugel(c, (r[0] + .01, r[1] + .008, r[2] * 1.02), b.nacht, 'head', 22, 14); augen(b, .06, .045, (.026, .011, .012), .38, .01)
    kapuze(b, b.top); b.rohr([(0, c[1] - .01, c[2] + r[2] * 1.12), (0, c[1] + r[1] * .9, c[2] + r[2] * 1.2), (0, c[1] + r[1] * 1.6, c[2] + r[2] * .8), (0, c[1] + r[1] * 1.9, c[2] + r[2] * .2)], lambda v: .062 * (1 - v) + .003, b.top, 'head', 12, 14)
    rn = np.random.default_rng(4)
    for i in range(40): a = i * 2.4; q = .13 + .11 * (i % 5) / 4; p = np.array([math.sin(a) * q, .03 + math.cos(a) * q * .7, 1.5 - .11 * (i % 5) / 4]); b.rohr([p, p + [math.sin(a) * .035, math.cos(a) * .03, -.02], p + [math.sin(a) * .05, math.cos(a) * .04, -.07]], lambda v: .02 * (1 - v) + .001, b.haar, 'chest', 6, 5)
    guertel(b, 1.05, b.leder, b.kante, b.glut, .034, .026); rock(b, b.top, .5, .7, 1.04, b.borte, 40, .05, .03); armschiene(b, b.leder, b.kante, .11, -.01, (.064, .052)); schuhe(b, .42, .08); cape(b, b.top, b.nacht, .16, 1.1); riemen(b, b.leder, (.15, 1.47), (-.15, 1.1), b.kante); schaft(b, b.leder, b.kante, (-.4, .56)); klinge(b, .48, 1, b.mat('#c4ccd8', 'metall'), .17); return b
def vg_skelett(B):   # Knochenkrieger: nur Knochen, dazu Reste der Rüstung – zerschlissener Schal, Schulterplatte, Gürtel mit Lendentuch, Beinschienen
    b, HB = schatten(B, ['#60d0ff', '#8a3a3a', '#e6dcc4', '#8a2a2a', '#3a2e2a', '#c89a4a'], 1.24); kn = b.top; kd = b.mat('#8a7c68', 'leder'); J = b.J; c, r = b.hc, b.hr; S = b.schnitt; b.M[kn].update(kind='leder')
    def kno(p, q, r0, w, m=None, dick=1.55, n=14): p, q = np.array(p, float), np.array(q, float); b.rohr([p + (q - p) * t for t in np.linspace(0, 1, 7)], lambda v: r0 * (.8 + (dick - .8) * (np.exp(-(v / .13) ** 2) + np.exp(-((1 - v) / .13) ** 2))) * (.25 if v < .001 or v > .999 else 1), m or kn, w, 9, n)   # Röhrenknochen mit Gelenkköpfen
    # Schädel
    b.kugel(c + [0, .012, r[2] * .3], (r[0] + .012, r[1] + .012, r[2] * .84), kn, 'head', 26, 18); b.kugel(c + [0, -r[1] * .5, -r[2] * .28], (r[0] * .72, r[1] * .56, r[2] * .5), kn, 'head', 20, 14); y0 = c[1] - r[1]
    for s in (1, -1):
        b.kugel((s * .044, y0 + .012, c[2] + r[2] * .02), (.034, .028, .036), b.nacht, 'head', 16, 10, rot=(s * .2, (0, 1, 0))); b.kugel((s * .044, y0 - .012, c[2] + r[2] * .02), (.014, .008, .014), b.glut, 'head', 10, 7); b.rohr([(s * .008, y0 + .004, c[2] + r[2] * .22), (s * .045, y0 - .008, c[2] + r[2] * .4), (s * .09, y0 + .035, c[2] + r[2] * .22)], .013, kn, 'head', 8, 10); b.rohr([(s * .03, y0 + .002, c[2] - r[2] * .36), (s * .07, y0 + .016, c[2] - r[2] * .3), (s * (r[0] + .004), y0 + .08, c[2] - r[2] * .12)], .013, kn, 'head', 8, 10)
        b.kugel((s * .011, y0 - .002, c[2] - r[2] * .25), (.009, .014, .018), b.nacht, 'head', 8, 6, rot=(s * -.3, (0, 1, 0))); b.rohr([(s * (r[0] - .012), c[1] - .005, c[2] - r[2] * .25), (s * (r[0] - .02), c[1] - .02, c[2] - r[2] * .8), (s * .05, y0 + .03, c[2] - r[2] * 1.05), (0, y0 + .012, c[2] - r[2] * 1.08)], .017, kn, 'head', 8, 14)
    b.kugel(c + [0, -r[1] * .55, -r[2] * .72], (r[0] * .62, r[1] * .42, r[2] * .16), b.nacht, 'head', 16, 8)
    for z, d in ((-.6, 1), (-.84, -1)): [b.kugel((x, y0 + .010 + 6 * x * x, c[2] + r[2] * z), (.0085, .009, .016), b.mat('#f8f2e0', 'glatt') if i == 0 else len(b.M) - 1, 'head', 7, 5) for i, x in enumerate(np.linspace(-.05, .05, 7))]
    # Wirbelsäule, Rippen, Becken
    we = lambda z: {'hips': 1.} if z < 1.0 else {'spine': 1.} if z < 1.12 else {'spineb': 1.} if z < 1.22 else {'chest': 1.} if z < 1.5 else {'neck': 1.}
    for z in np.arange(.96, 1.68, .042): y = S(z)[0] + (.035 if z < 1.45 else .0); w = we(z); b.kugel((0, y, z), (.03, .03, .018), kn, w, 12, 7); b.rohr([(0, y + .015, z), (0, y + .058, z - .014)], lambda v: .011 * (1 - .6 * v), kn, w, 6, 4)
    for i, z in enumerate((1.45, 1.4, 1.35, 1.3, 1.25, 1.2)):
        y, rx, ry = S(z); q = (.72, .86, .94, .95, .9, .8)[i]; vo = 1 if i < 4 else .55
        for s in (1, -1): b.rohr([(0, y + .04, z + .012), (s * rx * q * .62, y + ry * .62, z + .018), (s * rx * q, y + .0, z - .004), (s * rx * q * .72, y - ry * .78, z - .03), (s * (.012 if vo == 1 else .075), y - ry * (.98 if vo == 1 else .86), z - .034 - .012 * i)], .0125, kn, 'chest', 7, 18)
    y, rx, ry = S(1.36); b.rohr([(0, y - ry * .98, 1.44), (0, y - ry * 1.02, 1.34), (0, y - ry * .95, 1.22)], lambda v: .021 - .008 * v, kn, 'chest', 9, 10, .6)
    for s, w in ((1, 'left'), (-1, 'right')):
        b.rohr([(0, y - ry * .9, 1.465), (s * .08, y - ry * .7, 1.482), J[w + 'Arm'] + [0, 0, .015]], .014, kn, 'chest', 8, 10); b.kugel((s * .095, S(1.38)[0] + S(1.38)[2] * .92, 1.38), (.052, .014, .075), kn, 'chest', 14, 8, rot=(s * .25, (0, 1, 0))); y1 = S(.96)[0]
        b.kugel((s * .068, y1 + .012, .985), (.066, .036, .062), kn, 'hips', 16, 10, rot=(s * .5, (0, 1, 0))); b.rohr([(s * .09, y1 - .03, .93), (s * .03, y1 - .055, .89), (0, y1 - .055, .89)], .017, kn, 'hips', 8, 8)
        A, E, H = J[w + 'Arm'], J[w + 'Elbow'], J[w + 'Wrist']; kno(A, E, .021, w + 'Arm'); [kno(E + [0, d, d * .3], H + [0, d * .8, 0], .013, w + 'Elbow') for d in (.014, -.014)]; b.kugel(E, .031, kn, w + 'Elbow', 12, 8)
        b.kugel(H + [s * .03, 0, 0], (.034, .032, .017), kn, w + 'Wrist', 12, 8); h0 = H + [s * .07, 0, 0]
        for k, d in enumerate((-.03, -.01, .01, .03)): b.rohr([H + [s * .045, d * .8, 0], h0 + [s * .012, d, .004], h0 + [s * .034, d, -.012], h0 + [s * .034, d, -.04], h0 + [s * .012, d, -.052]], lambda v: .0095 - .003 * v, kn, w + 'Wrist', 7, 14)
        b.rohr([H + [s * .03, -.03, 0], H + [s * .06, -.055, -.015], H + [s * .085, -.05, -.035]], .009, kn, w + 'Wrist', 7, 8)
        L, K, N = J[w + 'Leg'], J[w + 'Knee'], J[w + 'Ankle']; kno(L, K, .027, w + 'Leg'); kno(K, N, .022, w + 'Knee'); b.rohr([K + [s * .02, .012, -.03], N + [s * .022, .008, .04]], .009, kn, w + 'Knee', 6, 6); b.kugel(K + [0, -.026, 0], (.034, .026, .038), kn, w + 'Knee', 12, 8)
        b.kugel(N + [0, .025, -.045], (.028, .036, .026), kn, w + 'Ankle', 10, 7); [b.rohr([N + [0, 0, -.02], N + [d * .7, -.06, -.045], N + [d * 1.2, -.14, -.066], N + [d * 1.35, -.185, -.07]], lambda v: .013 - .004 * v, kn, w + 'Ankle', 7, 10) for d in (-.03, -.01, .012, .032)]
        b.loft([((K[0] + (N[0] - K[0]) * t, K[1] + (N[1] - K[1]) * t - .004, K[2] + (N[2] - K[2]) * t), q, q * 1.08) for t, q in ((.22, .046), (.4, .05), (.8, .046), (.92, .055))], b.leder, w + 'Knee', 16, dick=b.kante)
    # Rüstungsreste
    eis = b.mat('#7a7468', 'metall'); A = J['leftArm']; [b.kugel((A[0] + .01 + .03 * i, A[1], A[2] + .035 - .04 * i), (.095 - .008 * i, .092 - .006 * i, .06), eis, 'leftArm', 18, 9, v1=.6) for i in range(3)]; b.rohr([(A[0] + .02, A[1], A[2] + .08), (A[0] + .06, A[1], A[2] + .17)], lambda v: .018 * (1 - v) + .001, b.kante, 'leftArm', 8, 5)
    armschiene(b, b.leder, b.kante, .09, -.01, (.042, .036)); guertel(b, 1.0, b.leder, b.kante, b.glut, .036, .02); rn = np.random.default_rng(3); y1, rx, ry = S(.98)
    for a in np.linspace(0, 2 * pi, 15)[:-1]: l = .2 + .16 * rn.random() + (.12 if abs(math.sin(a)) < .35 else 0); p = np.array([math.sin(a) * (rx + .012), y1 - math.cos(a) * (ry + .014), .99]); d = np.array([math.sin(a), -math.cos(a), 0]); b.rohr([p, p + d * .02 - [0, 0, l * .5], p + d * .035 - [0, 0, l]], lambda v: .046 * (1 - .75 * v ** 2), b.unter, 'hips', 8, 8, .22, tuple(d))
    b.ring((0, S(1.5)[0] + .004, 1.5), .098, .034, b.unter, 'chest', (pi / 2 + .12, (1, 0, 0)), 1.12, 28); [b.rohr([(x, .13, 1.5), (x * 1.5, .19, 1.34), (x * 1.7, .2, 1.1 + z)], lambda v: .055 * (1 - .8 * v ** 2), b.unter, 'chest', 9, 12, .2, (0, 1, 0)) for x, z in ((.03, .02), (-.04, -.1))]; return b
def vg_magier(B):   # Rissmagier: lange Kutte, hohe geschwungene Kapuze, Gesicht im Dunkeln, Stab mit schwebendem Kristall
    b, HB = schatten(B, ['#ff8a40', '#f0e8d8', '#7a2a3a', '#2a2038', '#1c1826', '#d8b050'], 1.22); b.koerper(*HB, zone_m(b, b.top, b.hose, b.dunkel, 1.56, arm=b.unter, aermellos=.6), glatt=8, **M_); c, r = b.hc, b.hr; b.kugel(c, (r[0] + .01, r[1] + .008, r[2] * 1.02), b.nacht, 'head', 22, 14); augen(b, .05, .046, (.031, .011, .014), .5, .01)
    kapuze(b, b.top); b.rohr([(0, c[1] + .02, c[2] + r[2] * .8), (0, c[1] + r[1] * .5, c[2] + r[2] * 1.7), (0, c[1] + r[1] * 1.3, c[2] + r[2] * 2.35), (0, c[1] + r[1] * 2.3, c[2] + r[2] * 2.2), (0, c[1] + r[1] * 2.6, c[2] + r[2] * 1.5)], lambda v: .115 * (1 - v) ** .8 + .006, b.top, 'head', 16, 22); b.kugel((0, c[1] + r[1] * 2.6, c[2] + r[2] * 1.4), .026, b.glut, 'head', 10, 7)
    b.loft([((0, .02, 1.69), .150, .150), ((0, .02, 1.6), .185, .18), ((0, .025, 1.55), .2, .185), ((0, .03, 1.5), .16, .15)], b.top, 'chest', 30, form=lambda a, v: (1 + .05 * np.cos(a * 5 + v * 4), 0), dick=b.borte)
    b.loft([((0, .03, 1.66), .125, .125), ((0, .03, 1.58), .15, .145), ((0, .035, 1.53), .24, .19), ((0, .03, 1.44), .325, .225), ((0, .03, 1.3), .36, .25), ((0, .03, 1.24), .365, .255)], b.unter, 'chest', 36, form=lambda a, v: (1 + .02 * np.cos(a * 9) * v, -.05 * v * np.abs(np.cos(a * 4.5))), dick=b.borte); [b.kugel((math.sin(a) * .335, .03 - math.cos(a) * .235, 1.42), .017, b.glut, 'chest', 8, 6) for a in (-.9, -.3, .3, .9)]
    rock(b, b.top, .09, .8, 1.06, b.borte, 60, .11, .03); mantel(b, b.unter, b.nacht, .3, .55, .95, 1.06, 16, .06, .05); aermel(b, b.unter, .078, .1, -.19, .16); b.rohr([(0, S_y, z) for S_y, z in ((b.schnitt(1.04)[0] - b.schnitt(1.04)[2] - .05, 1.04), (b.schnitt(1.0)[0] - b.schnitt(1.0)[2] - .085, .7), (b.schnitt(1.0)[0] - b.schnitt(1.0)[2] - .13, .34))], .07, b.unter, {'hips': 1.}, 9, 8, .16, (0, 1, 0)); guertel(b, 1.05, b.borte, b.gold, b.glut, .036, .04); schuhe(b, .2, .058)
    stab(b, b.leder, b.kante, b.glut, 0); q, F = griff(b, .16); [b.rohr([q(.8, .0), q(.92, v * .1), q(1.1, v * .11), q(1.22, v * .03)], lambda t: .018 * (1 - t) + .003, b.kante, 'rightWrist', 7, 12, 1, F) for v in (1, -1)]; b.rohr([q(.9, 0), q(1.03, 0), q(1.17, 0)], lambda v: .05 * min(v / .45, (1 - v) / .55) + .001, b.glut, 'rightWrist', 6, 9, 1, F); return b
