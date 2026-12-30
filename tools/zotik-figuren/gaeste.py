"""Gäste der Kapitelwelten (CHARACTERS_MASTER.md): Kael, Toren, Mirael, Eryn, Aera, dazu RiCARDO (Welt 33). Gleicher Baukasten und gleicher Stil wie die Gefährten in leute.py, feste Farben."""
from volk import *
def neu(B, sex, kopf, haut, augen, braue, haar, detail=.14, leder='#6b4028', dunkel='#33241d', gold='#cf9742', stein='#58b8ff'):
    b = B.Bau(sex); b.kopf = kopf; HB = gemeinsam(b, haut, augen, braue, detail); b.haar = b.mat(haar, 'haar'); b.leder = b.mat(leder, 'leder'); b.dunkel = b.mat(dunkel, 'leder'); b.gold = b.mat(gold, 'metall'); b.stein = b.mat(stein, 'leucht'); b.sohle = b.mat('#241a16', 'leder'); return b, HB
def hand(b, seite, neig, aus=-.03):   # wie griff(), für beide Hände: Ort(u längs, s quer, f flach)
    k = 1 if seite == 'left' else -1; h = b.J[seite + 'Wrist']; C = h + np.array([k * .085, -.005, aus]); U = np.array([-k * math.cos(neig), -math.sin(neig), 0]); F = np.array([0, 0, 1.]); S = np.cross(U, F); q = lambda u, s=0, f=0: C + U * u + S * s + F * f
    return q, lambda *p, r, m, n=None, seg=7, flach=1: b.rohr([q(*x) for x in p], r, m, seite + 'Wrist', seg, n, flach, F)
def handschuhe(m, m_, o, b, P, ab=-.02):
    x = np.abs(P[:, 0]); g = (x > b.J['leftWrist'][0] + ab) & (x < b.J['leftWrist'][0] + (.11 if b.body == 'm' else .10)) & (P[:, 2] > 1.2); m[g] = m_; o[g] = .003; return m, o
def brille(b, band, h=.56, r=.029):
    c, q = b.hc, b.hr; gz = c[2] + q[2] * h; b.loft([((0, c[1], gz + d), q[0] + o, q[1] + o) for d, o in ((-.013, .018), (-.011, .027), (.011, .027), (.013, .018))], band, 'head', 28)
    for s in (1, -1): p = (s * r * 1.28, c[1] - q[1] - .024, gz); b.ring(p, r, .008, b.gold, 'head'); b.kugel(p, (r * .9, .012, r * .9), b.stein, 'head', 14, 7)
def oberteil(b, m, innen, offen=.2, z=(1.47, 1.36, 1.2, 1.05), f=(.014, .034, .037, .041)):   # offene Jacke über Brust und Rücken
    b.loft([b.rumpfring(a, q) for a, q in zip(z, f)], m, lambda P: (lambda k: {'chest': k, 'spine': 1 - k})(ss(1.08, 1.28, P[:, 2])), 34, pi * offen, pi * (2 - offen), dick=innen)

def kael(B):   # Rissläufer: dunkler Kurzmantel, Halstuch, Rissdolche
    b, HB = neu(B, 'm', 1.2, '#e6b795', '#8a4fd8', '#1c1622', '#2c2438', .3, '#4a3340', '#241c26', '#a88a5a', '#b46aff'); J = b.J
    nacht = b.mat('#2a2735'); lila = b.mat('#5c2f86'); mantelm = b.mat('#3b3150', mal=saum(.045, .95, np.array([.62, .42, .85]))); hose = b.mat('#25232c'); tuch_ = b.mat('#7a3cae'); klinge = b.mat('#c9b8f2', 'metall')
    z0 = zone_m(b, nacht, hose, b.dunkel, arm=nacht, aermellos=.62); b.koerper(*HB, lambda P: handschuhe(*(lambda q: (q[0], b.dunkel, q[1]))(z0(P)), b, P), glatt=12)
    b.huelle(lambda P: (np.abs(P[:, 0]) < .17) & (P[:, 2] > 1.1) & (P[:, 2] < 1.42) & (P[:, 1] < .0), .026, b.leder); oberteil(b, mantelm, lila, .27); mantel(b, mantelm, lila, .56, .3, .8, 1.07, 13, .12, .041, 9); armschiene(b, b.leder, b.gold, .03, .0, (.062, .05)); schulter(b, b.leder, b.gold, .096, 2, b.stein)
    guertel(b, 1.06, b.leder, b.gold, b.stein, .046, .024); riemen(b, b.leder, (-.15, 1.46), (.15, 1.1), b.gold); y, rx, ry = b.schnitt(.93); tasche(b, rx + .06, y - .05, .94, b.leder, b.dunkel, b.gold, (.045, .028, .05)); stiefel(b, b.dunkel, (b.leder, b.gold), b.sohle, .42, .076)
    # Halstuch mit wehenden Enden
    b.loft([((0, .025, z), a, t) for z, a, t in ((1.45, .145, .13), (1.50, .15, .138), (1.555, .122, .118), (1.60, .108, .104), (1.585, .088, .086))], tuch_, {'neck': .5, 'chest': .5}, 30, form=lambda a, v: (1 + .035 * np.sin(a * 5 + v * 7), .012 * np.sin(a * 2)), dick=tuch_)
    w = umw(b, .14); [b.rohr([(s * .05, .12, 1.5), (s * .08, .19, 1.38), (s * (.12 + .02 * s), .23, 1.12), (s * .13, .27, .86 - .08 * s)], lambda v: .055 * (.7 + .5 * v) * (1 if v < .96 else .55), tuch_, w, 8, 14, .16, (0, 1, .1)) for s in (1, -1)]
    haarkappe(b, b.haar, .55, -.05, -.75, .012); stachelhaar(b, b.haar, 95, .066, 11, .026, -.6, -.15); lagen(b, b.haar, np.linspace(-1.1, 1.0, 9), lambda a: .30 - .25 * float(ss(.2, 1.1, np.array(abs(a - .35)))), .026, .022, 12, .3, (-.03, -.02), .06, .006)
    for s in ('left', 'right'):
        q, T = hand(b, s, 1.95); T((-.1, 0), (.06, 0), r=.013, m=b.dunkel, n=6, seg=8); T((-.13, 0), (-.095, 0), r=lambda v: .01 + .012 * math.sin(pi * v), m=b.gold, n=6); T((.09, -.06), (.062, 0), (.09, .06), r=lambda v: .013 * (1 - abs(v - .5)), m=b.gold, n=9, flach=.8)
        T((.07, 0), (.2, .012), (.34, 0), (.46, -.035), r=lambda v: .031 * (1 if v < .55 else max(.02, (1 - v) / .45) ** .7), m=klinge, n=16, seg=4, flach=.24); T((.09, 0), (.22, .012), (.36, -.005), r=lambda v: .009 * (1 - v * .7), m=b.stein, n=9, seg=4, flach=1.1)
    return b
def toren(B):   # junger Schmied: ärmelloses Hemd, Lederschürze, Schweißerbrille, Gluthammer
    b, HB = neu(B, 'm', 1.2, '#d99a70', '#b8622a', '#3a1c10', '#8e3a1c', .45, '#7a4a28', '#3a2519', '#c4883c', '#ff9a3a'); J = b.J
    rot = b.mat('#a83a22'); hose = b.mat('#3d3533'); schuerze = b.mat('#8a5a34', 'leder', mal=saum(.06, .94)); stahl = b.mat('#8b94a2', 'metall')
    z0 = zone_m(b, rot, hose, b.dunkel, 1.5, arm=HB[0], aermellos=.241, v=1.36, vm=HB[0]); b.koerper(*HB, lambda P: handschuhe(*(lambda q: (q[0], b.dunkel, q[1]))(z0(P)), b, P, -.06), glatt=6)
    b.huelle(lambda P: (np.abs(P[:, 0]) < .125) & (P[:, 2] > .98) & (P[:, 2] < 1.38) & (P[:, 1] < 0), .028, schuerze); schurz(b, schuerze, .5, 1.04, .42); [riemen(b, b.leder, (s * .12, 1.5), (s * .1, 1.33), None, .013) for s in (1, -1)]
    armschiene(b, b.leder, b.gold, .05, -.01, (.07, .06)); guertel(b, 1.05, b.dunkel, b.gold, b.stein, .052, .03); stiefel(b, b.dunkel, (b.leder, b.gold), b.sohle, .40, .08); a = J['leftArm']
    b.loft([((abs(a[0]) - .035 + x, a[1] - .004, a[2] - .012), q, q) for x, q in ((-.01, .06), (.0, .085), (.04, .1), (.09, .098))], b.leder, {'leftShoulder': .4, 'leftArm': .6}, 16, X=(0, 1, 0), Z=(0, 0, 1), a0=-pi * .62, a1=pi * .62, dick=b.leder); b.kugel((abs(a[0]) + .02, a[1] - .08, a[2] + .035), (.02, .014, .02), b.gold, {'leftShoulder': .4, 'leftArm': .6}, 10, 6)
    y, rx, ry = b.schnitt(.93); tasche(b, rx + .075, y - .03, .92, b.leder, b.dunkel, b.gold, (.05, .032, .06)); [b.rohr([(-(rx + .07), y - .02 + s * .012, 1.03), (-(rx + .085), y - .02 + s * .035, .92), (-(rx + .09), y - .02 - s * .01, .78), (-(rx + .09), y - .02 + s * .008, .66)], .009, stahl, 'hips', 7, 12) for s in (1, -1)]   # Zange
    kurz = lambda a: .2 - .35 * abs(math.sin(a * .5)); haarkappe(b, b.haar, .55, -.05, -.75, .012); stachelhaar(b, b.haar, 120, .062, 21, .027, -.5, .5); brille(b, b.dunkel, .52, .031)
    q, T = hand(b, 'right', 1.75); T((-.2, 0), (.16, 0), (.5, 0), r=lambda v: .017 + .003 * math.sin(v * 30), m=b.leder, n=18, seg=9)
    for u in (-.2, -.06, .36): T((u - .016, 0), (u + .016, 0), r=.024, m=b.gold, n=4, seg=10)
    T((.5, -.16), (.5, -.15), (.5, .13), (.5, .16), r=lambda v: .068 if .06 < v < .94 else .058, m=stahl, n=16, seg=8); [T((.5, s - .013), (.5, s + .013), r=.077, m=b.gold, n=4, seg=8) for s in (-.11, .11)]; T((.5, -.035), (.5, .035), r=.0735, m=b.stein, n=5, seg=8); T((.56, 0), (.6, 0), r=lambda v: .03 * (1 - v) + .004, m=b.gold, n=5, seg=8)
    return b
def mirael(B):   # Aqualis-Ingenieurin: Arbeitsjacke, Werkzeuggurt, Brille, großer Ventilschlüssel
    b, HB = neu(B, 'w', 1.28, '#f5c9a6', '#22a6b8', '#a8501e', '#e8763a', .22, '#7a4a28', '#3a2a24', '#c98f3e', '#4fe0f0'); J = b.J
    creme = b.mat('#f0e6d2'); teal = b.mat('#1f7f8c', mal=saum(.05, .94)); teal2 = b.mat('#1f7f8c'); hose = b.mat('#33506a'); innen = b.mat('#8ad0d0')
    z0 = zone_w(b, creme, hose, b.dunkel, 1.385, taille=b.leder, strumpf=hose); b.koerper(*HB, lambda P: handschuhe(*(lambda q: (q[0], b.dunkel, q[1]))(z0(P)), b, P)); aermel(b, teal2, .064, .076, -.17, .02, .05, b.gold); oberteil(b, teal, innen, .3, (1.40, 1.32, 1.22, 1.12), (.012, .032, .036, .04)); armschiene(b, b.leder, b.gold, .1, .0, (.056, .044)); schulter(b, teal2, b.gold, .076, 1, b.stein)
    y, rx, ry = b.schnitt(.93); ring = lambda z, f: ((0, y + .005, z), rx + f, ry + f); mantel(b, teal, innen, .66, .5, .9, 1.02, 9, .03, .032, 5); guertel(b, 1.03, b.leder, b.gold, b.stein, .036, .024); guertel(b, .955, b.leder, b.gold, b.stein, .04, .018)
    for s in (1, -1): tasche(b, s * (rx + .066) * .93, y - .05, .885, b.leder, b.dunkel, b.gold, (.045, .03, .05))
    for i, h in enumerate((.10, .13, .09)): b.rohr([(-(rx + .11), y - .075 + i * .026, .91), (-(rx + .11), y - .075 + i * .026, .95 + h)], .0085, b.gold if i % 2 else b.dunkel, 'hips', 7, 4)
    stiefel(b, b.dunkel, (b.leder, b.gold), b.sohle, .38); [b.kugel((J[w][0], J[w][1] - .058, J[w][2] + .005), (.045, .026, .055), b.leder, {w: .5, w.replace('Knee', 'Leg'): .5}, 12, 7) for w in ('leftKnee', 'rightKnee')]
    kragen(b, creme, .08, .03, .2, None); b.loft([((0, .035, 1.455), .066, .062), ((0, .032, 1.435), .078, .075), ((0, .03, 1.42), .1, .085)], b.stein, {'neck': .4, 'chest': .6}, 20) if 0 else None
    # hoher Pferdeschwanz
    haarkappe(b, b.haar, .62); deckhaar(b, b.haar, -.6, 20, 5); pony(b, b.haar, 9, .9, 31, .022, .014, .66, 1.35); c, r = b.hc, b.hr; w = lambda P: (lambda k: {'head': 1 - k, 'chest': k})(ss(c[2] - .12, J['chest'][2], P[:, 2]) * .5); rg = np.random.default_rng(4); z1 = c[2] + r[2] * .72; y1 = c[1] + r[1] * .82; b.ring((0, y1 + .008, z1 + .008), .03, .012, b.leder, 'head', (.75, (1, 0, 0)))
    for i in range(16): a = i * 2.4; d = .02 * math.sqrt(i / 16 * 2); e = rg.uniform(-.05, .05); b.rohr([(math.cos(a) * d * .5, y1 - .01, z1 - .01 + math.sin(a) * d * .5), (math.cos(a) * d * 1.6, y1 + .07, z1 + .035 + math.sin(a) * d), (math.cos(a) * d * 2.6 + e * .3, y1 + .11 + math.sin(a) * d, z1 - .1), (math.cos(a) * d * 2.4 + e, y1 + .09 + math.sin(a) * d * 1.4, z1 - .25), (math.cos(a) * d * 1.4 + e * 1.3, y1 + .12 + math.sin(a) * d, z1 - .36 + e)], lambda v: .024 * math.sin(pi * min(1, .2 + v * .8)) ** .7 + .001, b.haar, w, 6, 16, .6, (0, 1, .2))
    brille(b, b.dunkel, .60, .027)
    q, T = hand(b, 'right', .22, .04); T((-.42, 0), (.45, 0), r=lambda v: .015 + .002 * math.sin(v * 50), m=b.gold, n=26, seg=9)
    for u in (-.42, -.09, .09, .4): T((u - .015, 0), (u + .015, 0), r=.023, m=b.leder, n=4, seg=9)
    for s in (1, -1): T((.45, 0), (.5, s * .055), (.58, s * .072), (.66, s * .035), r=lambda v: .024 * (1 - .35 * v), m=b.gold, n=12, seg=8, flach=.7)
    T((.47, 0), (.54, 0), r=.028, m=b.stein, n=5, seg=8); T(*[(-.48 + .05 * math.cos(t), .05 * math.sin(t)) for t in np.linspace(0, 2 * pi, 12)], r=.012, m=b.gold, n=22, seg=7); return b
def eryn(B):   # Archivarin: Sternenrobe, langes Silberhaar, Mondreif, leuchtende Schriftrolle
    b, HB = neu(B, 'w', 1.28, '#f6dccb', '#6f6fe0', '#8c8cae', '#d3d3ea', .1, '#4a3550', '#2a2234', '#d8c078', '#a8a0ff'); J = b.J; SI = np.array([.86, .80, .58])
    def sterne(col, h, P, u, v, s):
        rn = np.sin(P[:, 0] * 83 + 1) * np.sin(P[:, 2] * 71) * np.sin(P[:, 1] * 67 + 2); k = (rn > .80) | (v > .95) | (u < .025) | (u > .975); return np.where(k[:, None], SI, col * (1.2 - .35 * v)[:, None]), h + k * .3
    nacht = b.mat('#33366f'); robe = b.mat('#383c80', mal=sterne); innen = b.mat('#8f8fd8'); hell = b.mat('#e8e6f4', mal=saum(.06, .95, SI)); weiss = b.mat('#e8e6f4'); lila = b.mat('#6a57a8')
    z0 = zone_w(b, weiss, nacht, b.dunkel, 1.40, taille=nacht, strumpf=nacht); b.koerper(*HB, z0); aermel(b, nacht, .06, .115, -.17, .2, .04, b.gold); y, rx, ry = b.schnitt(.95); ring = lambda z, f: ((0, y + .006, z), rx + f, ry + f)
    rock(b, lila, .24, .95, 1.0, b.gold); b.loft([ring(z, f) for z, f in ((1.02, .036), (.9, .062), (.6, .13), (.3, .19))], hell, rockw(.95, .7, .72), 9, -.3, .3, dick=weiss); oberteil(b, robe, innen, .24, (1.40, 1.32, 1.2, 1.05), (.012, .032, .036, .04)); mantel(b, robe, innen, .16, .22, 1.05, 1.05, 14, .03, .04, 8); guertel(b, 1.03, b.leder, b.gold, b.stein, .042, .022); stiefel(b, b.dunkel, (b.leder, b.gold), b.sohle, .32)
    b.loft([((0, .035, 1.43), .10, .092), ((0, .03, 1.385), .19, .135), ((0, .03, 1.31), .245, .165)], nacht, 'chest', 32, dick=innen); kragen(b, nacht, .088, .065, .18, b.gold); b.ring((0, -.105, 1.36), .02, .005, b.gold, 'chest'); b.kugel((0, -.108, 1.36), (.014, .008, .014), b.stein, 'chest', 10, 6)
    buch = b.mat('#7a3a5a', 'leder'); b.kasten((rx + .085, y - .03, .86), (.026, .07, .085), buch, 'hips'); b.kasten((rx + .088, y - .036, .86), (.018, .072, .076), weiss, 'hips'); b.ring((rx + .115, y - .03, .87), .02, .005, b.gold, 'hips', (pi / 2, (0, 0, 1)))
    haarkappe(b, b.haar, .62); straehnen(b, b.haar, .86, 20, 41, .40, .034, .008, 2, .75); pony(b, b.haar, 9, .85, 42, .022, .0, .62, 1.3)
    c, r = b.hc, b.hr; b.loft([((0, c[1], c[2] + r[2] * .60 + d), r[0] + o, r[1] + o) for d, o in ((-.006, .022), (-.004, .029), (.004, .029), (.006, .022))], b.gold, 'head', 28); b.rohr([(math.sin(t) * .02, c[1] - r[1] - .034, c[2] + r[2] * .60 + .012 - math.cos(t) * .02) for t in np.linspace(-1.9, 1.9, 9)], lambda v: .007 * math.sin(pi * (.08 + .84 * v)) + .001, b.gold, 'head', 6, 14); b.kugel((0, c[1] - r[1] - .034, c[2] + r[2] * .60 + .013), .007, b.stein, 'head', 8, 5)
    q, T = hand(b, 'right', .05, .03); perg = b.mat('#f2e2b8'); T((-.17, 0), (.17, 0), r=.028, m=perg, n=8, seg=12); [T((s * .17, 0), (s * .205, 0), r=lambda v: .034 * (1 - .4 * v), m=b.gold, n=5, seg=10) for s in (1, -1)]; [T((u - .006, 0), (u + .006, 0), r=.0305, m=b.stein, n=3, seg=12) for u in (-.09, .09)]; T((-.02, 0), (.02, 0), r=.031, m=lila, n=3, seg=12); return b
def aera(B):   # Navigatorin: Fliegerjacke, Schulterumhang, blonder Bob mit Zopf, Sternenlanze
    b, HB = neu(B, 'w', 1.28, '#f8d2b2', '#3f86e0', '#b07a28', '#f2c04a', .18, '#7a4a2a', '#352823', '#d8a040', '#ffe070'); J = b.J
    navy = b.mat('#27468c', mal=saum(.05, .94)); navy2 = b.mat('#27468c'); weiss = b.mat('#f4efe4'); creme = b.mat('#efe2c0', mal=saum(.03, .94)); rot = b.mat('#c8483a'); hose = b.mat('#efe8da'); gelb = b.mat('#e0b048')
    z0 = zone_w(b, weiss, hose, b.dunkel, 1.40, taille=navy2, strumpf=b.dunkel); b.koerper(*HB, lambda P: handschuhe(*(lambda q: (q[0], b.dunkel, q[1]))(z0(P)), b, P)); aermel(b, navy2, .063, .078, -.17, .15, .04, b.gold); oberteil(b, navy, gelb, .2, (1.40, 1.32, 1.2, 1.05), (.012, .032, .036, .04)); mantel(b, navy, gelb, .52, .46, 1.0, 1.04, 7, .08, .04, 14); [b.kugel((s * .05, b.schnitt(z)[0] - b.schnitt(z)[2] - .032, z), .009, b.gold, 'chest' if z > 1.2 else 'spine', 8, 5) for s in (1, -1) for z in (1.12, 1.2)]
    schulter(b, navy2, b.gold, .08, 2, b.stein); guertel(b, 1.03, b.leder, b.gold, b.stein, .042, .024); armschiene(b, b.leder, b.gold, .15, .0, (.052, .044)); stiefel(b, b.dunkel, (b.leder, b.gold), b.sohle, .40); y, rx, ry = b.schnitt(.93); tasche(b, rx + .066, y - .04, .89, b.leder, b.dunkel, b.gold, (.045, .03, .05)); b.kugel((-(rx + .07), y - .05, .9), (.02, .042, .042), b.gold, 'hips', 14, 8); b.kugel((-(rx + .084), y - .054, .9), (.012, .031, .031), b.stein, 'hips', 12, 6)   # Kompass
    cape(b, creme, gelb, .72, .75); b.loft([((0, .025, z), a, t) for z, a, t in ((1.385, .115, .105), (1.42, .118, .108), (1.455, .098, .092), (1.485, .086, .082), (1.475, .07, .068))], rot, {'neck': .5, 'chest': .5}, 28, form=lambda a, v: (1 + .035 * np.sin(a * 5 + v * 7), .008 * np.sin(a * 2)), dick=rot)
    haarkappe(b, b.haar, .62); straehnen(b, b.haar, 1.33, 18, 51, .39, .034, .016, 2, .55); pony(b, b.haar, 9, .95, 52, .022, -.014, .7, 1.35); c, r = b.hc, b.hr; w = lambda P: (lambda k: {'head': 1 - k, 'chest': k})(ss(c[2] - .1, J['chest'][2], P[:, 2]) * .7)
    b.rohr([(-(r[0] + .008), c[1] - .03, c[2] + .03), (-(r[0] + .03), c[1] - .05, c[2] - .08), (-(r[0] + .02), c[1] - .08, c[2] - .2), (-(r[0] + .01), c[1] - .085, c[2] - .32)], lambda v: .021 * (1 - .4 * v) * (.78 + .3 * abs(math.sin(v * 16))), b.haar, w, 8, 32); b.ring((-(r[0] + .012), c[1] - .083, c[2] - .295), .015, .006, b.gold, w)
    s_ = (r[0] + .026, c[1] - .035, c[2] + .075); [b.kugel((s_[0], s_[1] + math.sin(k * 2 * pi / 5) * .016, s_[2] + math.cos(k * 2 * pi / 5) * .016), (.006, .009, .017), b.stein, 'head', 8, 5, rot=(-k * 2 * pi / 5, (1, 0, 0))) for k in range(5)]
    q, T = hand(b, 'right', .16, .05); T((-.7, 0), (0, .003), (.72, 0), r=.0125, m=navy2, n=10, seg=9); [T((u - .014, 0), (u + .014, 0), r=.02, m=b.gold, n=4, seg=9) for u in (-.7, -.1, .1, .56, .7)]
    T((.72, 0), (.86, 0), (1.1, 0), r=lambda v: .046 * min(v / .3, (1 - v) / .7) + .001, m=b.stein, n=12, seg=4, flach=.4)
    for s in (1, -1): T((.72, 0), (.76, s * .06), (.80, s * .13), r=lambda v: .022 * (1 - v) + .001, m=b.gold, n=9, seg=5, flach=.5); T((.7, 0), (.65, s * .045), (.6, s * .075), r=lambda v: .015 * (1 - v) + .001, m=b.gold, n=8, seg=5, flach=.5)
    return b
def rico(B):   # RiCARDO, Radiomacher im RicoReWi-Sendegebiet: hochgestyltes Haar, Vollbart, Septum, Kreuz-Ohrring links, lila Shirt, Kopfhörer um den Hals, Mikrofon
    b, HB = neu(B, 'm', 1.2, '#f0c4a0', '#7a4a2a', '#2e1a10', '#4a2c18', .22, '#4a3024', '#1f1c26', '#c4ccd6', '#b070ff'); J = b.J
    lila = b.mat('#7a3cc8'); jacke = b.mat('#262a3c', mal=saum(.05, .95, np.array([.16, .72, .66]))); futter = b.mat('#1f8f86'); hose = b.mat('#33405c'); schwarz = b.mat('#17161c', 'leder'); tk = b.mat('#2fd0b8', 'leucht')
    b.koerper(*HB, zone_m(b, lila, hose, b.dunkel, arm=HB[0], aermellos=.40), glatt=12); aermel(b, lila, .076, .072, -.30, .0); oberteil(b, jacke, futter, .25); mantel(b, jacke, futter, .80, .27, .35, 1.07, 9, .02, .04, 5)
    guertel(b, 1.05, b.leder, b.gold, b.gold, .042, .022); armschiene(b, b.leder, b.gold, .09, -.01, (.058, .05)); stiefel(b, b.dunkel, (b.leder, b.gold), b.sohle, .36, .074); y, rx, ry = b.schnitt(.95); tasche(b, rx + .06, y - .04, .92, b.leder, b.dunkel, b.gold, (.045, .028, .05))
    # Kopfhörer um den Hals: Bügel hinten, Muscheln vorn auf den Schlüsselbeinen
    w = {'neck': .3, 'chest': .7}; b.rohr([(.105, -.085, 1.485), (.135, .0, 1.53), (.095, .1, 1.555), (0, .135, 1.56), (-.095, .1, 1.555), (-.135, .0, 1.53), (-.105, -.085, 1.485)], .014, schwarz, w, 8, 30, 1.5, (0, 0, 1))
    for s in (1, -1): b.kugel((s * .098, -.108, 1.47), (.047, .024, .05), schwarz, w, 16, 9); b.kugel((s * .098, -.126, 1.47), (.036, .014, .039), lila, w, 14, 8); b.ring((s * .098, -.131, 1.47), .026, .0045, tk, w)
    # Haare: Seiten kurz, oben nach vorn oben gestylt
    haarkappe(b, b.haar, .55, -.05, -.75, .012); el = lambda a: .55 * ((1 + math.cos(a)) / 2) ** 2 - .5 * ((1 - math.cos(a)) / 2) ** 1.2 + .22 * math.sin(a) ** 2; lagen(b, b.haar, np.linspace(1.0, 2 * pi - 1.0, 22), el, .013, .021, 4, .0, tief=.004)   # Seiten und Nacken kurz
    c, r = b.hc, b.hr; rg = np.random.default_rng(6)
    for y, n, l, br in ((-.66, 9, .07, .021), (-.42, 9, .064, .022), (-.14, 9, .054, .022), (.14, 8, .044, .021), (.42, 7, .034, .02)):   # Tolle: Reihen von vorn nach hinten, vorn am längsten
        for x in np.linspace(-.56, .56, n):
            x_ = x + rg.uniform(-.04, .04); d = np.array([x_, y, math.sqrt(max(.05, 1 - x_ * x_ - y * y))]); s0 = c + d * (r + .006); k = l * rg.uniform(.85, 1.18) * (1 - .35 * abs(x)); q = np.array([x_ * .35 + rg.uniform(-.1, .1), -.42 if y < -.4 else -.18, 1.]); q /= np.linalg.norm(q)
            b.rohr([s0 - d * .012, s0 + q * k * .4 + d * .004, s0 + q * k * .8 + np.array([.004, .006, 0]), s0 + q * k + np.array([.008, .02, .004])], lambda v, br=br: br * (1 - v) ** .55 + .001, b.haar, 'head', 7, 9, .9, (0, -1, .4))
    vollbart(b, b.haar, .02, .45)
    # Septum und Kreuz-Ohrring: Lage aus der Haut gemessen
    P = b.raw['haut'][0]; e = b.raw['auge'][0]; ez = (e[:, 2].min() + e[:, 2].max()) / 2; n = P[(np.abs(P[:, 0]) < .012) & (P[:, 2] < ez) & (P[:, 2] > ez - .055)]; n = n[np.argmin(n[:, 1])]; b.ring((0, n[1] + .006, n[2] - .010), 0.0062, .0016, b.gold, 'head')
    o = P[(P[:, 2] > ez - .05) & (P[:, 2] < ez + .03)]; o = o[np.argmax(o[:, 0])]; ox, oy, oz = o[0] - .002, o[1], ez - .042; b.ring((ox, oy, oz), .008, .002, b.gold, 'head'); b.kasten((ox, oy, oz - .03), (.0035, .0035, .02), schwarz, 'head'); b.kasten((ox, oy, oz - .023), (.0035, .012, .0035), schwarz, 'head')
    # Mikrofon
    q, T = hand(b, 'right', 1.75); T((-.09, 0), (.11, 0), r=lambda v: .015 + .007 * v, m=schwarz, n=8, seg=10); T((.105, 0), (.122, 0), r=.03, m=tk, n=4, seg=12); T((.12, 0), (.15, 0), (.19, 0), r=lambda v: .034 * math.sin(pi * min(1, .3 + .68 * v)) ** .6 + .001, m=b.gold, n=10, seg=12)
    return b
