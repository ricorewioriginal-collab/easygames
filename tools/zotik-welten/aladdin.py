"""Bausatz für die Stadt der tausend Kuppeln (Galland): Mondnacht über weißem Alabaster, kobaltblaue Zwiebelkuppeln, Kielbögen, Gitterfenster mit Lampenlicht, Buntglaslampen, Seide.
   python3 tools/zotik-welten/aladdin.py [ziel.glb]   Materialien: siehe weltkit.js, Tabelle aladdin."""
from formen import *
def platte(t, M, P, d, m, rand=None):
    n = len(P); t.add([(x, -d / 2, z) for x, z in P], [tuple(range(n))], m, False, M); t.add([(x, y, z) for x, z in P for y in (-d / 2, d / 2)], [(2 * i, 2 * i + 1, 2 * ((i + 1) % n) + 1, 2 * ((i + 1) % n)) for i in range(n)], rand or m, False, M)
def kiel(w, h, n=6):
    """Kielbogen (x, z): Fuß bei 0, Spitze bei h, halbe Breite w; bauchig wie ein Hufeisen"""
    zs = h - w * 1.45; L = [(-w * .86, 0), (-w * .86, zs * .8)]
    for k in range(n + 1): u = k / n; x = w * (cos(u * pi / 2) ** .8 if u < 1 else 0); z = zs + w * (.95 * sin(u * pi / 2) ** 1.1 + .5 * u ** 5); L.append((-x, z))
    return L + [(-x, z) for x, z in L[-2::-1]]
def rahmen(t, M, P, r, m, d=0): t.rohr([pt(M, x, d, z) for x, z in P], r, m, 5)
def leiste(t, M, x, y, z, sx, sz, m='holz'):
    """Flache Gitterleiste, nur Vorderseite"""
    t.add([(x - sx / 2, y, z), (x + sx / 2, y, z), (x + sx / 2, y, z + sz), (x - sx / 2, y, z + sz)], [(0, 1, 2, 3)], m, False, M)
def fasche(t, M, P, b, m, d=.06):
    """Flacher Rahmen um den Bogen P"""
    n = len(P); Q = [(x * (1 + b), z * (1 + b * .45)) for x, z in P]; t.add([(x, -d, z) for x, z in P + Q] + [(x, 0, z) for x, z in Q], [q for i in range(n - 1) for q in ((i, i + 1, n + i + 1, n + i), (n + i, n + i + 1, 2 * n + i + 1, 2 * n + i))], m, False, M)
def zwiebel(t, M, r, m='kobalt', n=18, rippen=True, spitze=1.0, hals=True):
    """Zwiebelkuppel auf z 0, Bauch r, Höhe rund 1.9 r, mit Goldrippen und Spitze"""
    PR = [(.86, 0), (1.0, .22), (1.04, .48), (.96, .78), (.74, 1.08), (.46, 1.36), (.22, 1.62), (.05, 1.95)]
    if hals: t.dreh([(r * .95, -r * .3), (r * .95, 0)], 'alabaster1', n, M); t.dreh([(r * 1.0, -r * .06), (r * 1.0, r * .06)], 'gold', n, M)
    t.dreh([(a * r, b * r) for a, b in PR], m, n, M)
    if rippen: [t.rohr([pt(M, cos(a) * q * r * 1.005, sin(a) * q * r * 1.005, z * r) for q, z in PR], r * .028, 'gold', 3) for a, _, _ in kreis(8, 1, .2)]
    s = r * spitze; t.rohr([pt(M, 0, 0, 1.85 * r), pt(M, 0, 0, 1.9 * r + s * .7)], .05 * s + .01, 'gold', 5)
    for z, q in ((.12, .13), (.34, .09), (.5, .055)): p = pt(M, 0, 0, 1.9 * r + s * z); t.kugel(*p, q * s, q * s, q * s, 'gold', 8, 5)
def gitterfenster(t, M, w, h, licht='licht', laib='alabaster1', nx=3):
    """Leuchtendes Kielbogenfenster mit Holzgitter"""
    P = kiel(w, h, 4); t.add([(x, -.04, z) for x, z in P], [tuple(range(len(P)))], licht, False, M); fasche(t, M, P, .28, laib, .11); t.kasten(0, -.08, -.14, w * 2.5, .24, .14, laib, .02, M)
    for k in range(-nx + 1, nx): x = w * .8 * k / nx; top = h * (.96 - .42 * (abs(k) / nx) ** 1.2); leiste(t, M, x, -.07, 0, .04, top)
    for k in range(1, 6): leiste(t, M, 0, -.075, h * .14 * k, w * 1.72, .04)
def band(t, M, L, h, m='kobalt', m2='tuerkis'):
    """Kachelband mit Rauten entlang x"""
    t.kasten(0, 0, 0, L, .08, h, m, .001, M); [t.kasten(0, -.02, z, L + .02, .1, h * .1, 'gold', .001, M) for z in (0, h * .9)]; n = max(2, round(L / (h * 1.25)))
    for i in range(n): x = -L / 2 + L * (i + .5) / n; q = h * .32; t.add([(x - q, -.055, h / 2), (x, -.055, h / 2 - q), (x + q, -.055, h / 2), (x, -.055, h / 2 + q)], [(0, 1, 2, 3)], m2 if i % 2 else 'elfenbein', False, M)
def zinnen(t, W, D, z, m, M=I4, s=.95):
    """Brüstung mit abgetreppten Zinnen"""
    for q, L, E in ((0, W, D), (pi / 2, D, W), (pi, W, D), (-pi / 2, D, W)):
        N = M @ RZ(q); t.kasten(0, -E / 2 + .13, z, L, .26, .3, m, .02, N); n = max(2, round(L / s)); [t.add([(-L / 2 + L * (i + .5) / n + a * s * .42, y, z + .3 + b * s * .62) for y in (-E / 2 + .04, -E / 2 + .22) for a, b in ((-1, 0), (1, 0), (1, .42), (.5, .5), (0, .95), (-.5, .5), (-1, .42))], [tuple(range(7)), tuple(range(13, 6, -1))] + [(k, k + 1, k + 8, k + 7) for k in range(1, 6)], m, False, N) for i in range(n)]
def erker(t, M, w=1.5, h=1.9, d=.8):
    """Holzerker mit Gitterfenstern"""
    t.kasten(0, -d / 2, 0, w, d, .18, 'holz', .03, M); t.kasten(0, -d / 2, h - .15, w + .16, d + .16, .15, 'holz', .03, M); t.kasten(0, -d / 2 + .03, .18, w - .16, d - .1, h - .3, 'licht', .001, M); [t.rohr([pt(M, s * (w / 2 - .1), -.02, -.6), pt(M, s * (w / 2 - .1), -d + .1, .02)], .07, 'holz', 5) for s in (-1, 1)]
    for x in (-1, 0, 1): t.kasten(x * (w / 2 - .06), -d + .05, .18, .1, .1, h - .32, 'holz', .001, M)
    for k in range(1, 7): z = .18 + (h - .34) * k / 7; leiste(t, M, 0, -d + .03, z, w - .1, .05); [leiste(t, M @ RZ(s * pi / 2), s * d / 2, -w / 2 + .05, z, d - .1, .05) for s in (-1, 1)]
    for k in range(1, 6): leiste(t, M, -w / 2 + w * k / 6, -d + .03, .18, .045, h - .34)
    zwiebel(t, M @ T3(0, -d / 2, h), min(w, d) * .42, 'tuerkis', 12, False, .9, False)
def ampel(t, x, y, z, s=1.0, m='glasrot', seil=.6):
    """Hängende Buntglaslampe, Mitte bei z"""
    t.rohr([(x, y, z + .3 * s), (x, y, z + .3 * s + seil)], .012, 'gold', 3); M = T3(x, y, z); t.dreh([(.05 * s, -.34 * s), (.2 * s, -.2 * s), (.27 * s, 0), (.2 * s, .18 * s)], m, 8, M); t.dreh([(.22 * s, .16 * s), (.12 * s, .3 * s), (.03 * s, .4 * s)], 'gold', 8, M); t.dreh([(.285 * s, -.03 * s), (.285 * s, .03 * s)], 'gold', 8, M); t.kugel(x, y, z - .38 * s, .05 * s, .05 * s, .08 * s, 'gold', 6, 4)
def stoffbahn(t, a, b, w, m, hang=.5, n=8, saum='gold'):
    """Durchhängende Stoffbahn von a nach b, Breite w in x"""
    P = [(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u - hang * sin(pi * u)) for u in [k / n for k in range(n + 1)]]; t.add([(x + s * w / 2, y, z) for x, y, z in P for s in (-1, 1)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], m, True); [t.rohr([(x + s * w / 2, y, z) for x, y, z in P], .035, saum, 3) for s in (-1, 1)]
def teppich(t, M, L, B, m, m2='safran', welle=.0):
    n = 10; f = lambda u: welle * sin(u * 2 * pi * 1.2)
    for q, dz, mm in ((1, 0, m), (.86, .012, m2), (.76, .024, m)): t.add([(L * q * (k / n - .5), s * B / 2 * (q if q == 1 else q - .02), .03 + dz + f(k / n)) for k in range(n + 1) for s in (-1, 1)], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], mm, True, M)
    for r, mm in ((.3, 'gold'), (.22, 'kobalt'), (.1, 'elfenbein')): t.add([(cos(a) * r * B * (1.5 if k % 2 == 0 else 1), sin(a) * r * B, .062 + (.3 - r) * .06 + f(.5 + cos(a) * r * B / L)) for k, (a, _, _) in enumerate(kreis(12))], [tuple(range(12))], mm, False, M)
    [t.rohr([pt(M, s * L / 2, -B / 2 + B * (k + .5) / 9, .03 + f(.5 + s * .5)), pt(M, s * (L / 2 + .16), -B / 2 + B * (k + .5) / 9, .01 + f(.5 + s * .5))], .02, 'gold', 3) for s in (-1, 1) for k in range(9)]
def krug(t, M, s, m='ton', b='kobalt'):
    t.dreh([(.14 * s, 0), (.34 * s, .3 * s), (.36 * s, .5 * s)], m, 12, M); t.dreh([(.36 * s, .5 * s), (.34 * s, .62 * s)], b, 12, M); t.dreh([(.34 * s, .62 * s), (.14 * s, .86 * s), (.12 * s, 1.0 * s), (.19 * s, 1.08 * s), (.1 * s, 1.06 * s)], m, 12, M); [t.rohr([pt(M, q * .12 * s, 0, .98 * s), pt(M, q * .32 * s, 0, .92 * s), pt(M, q * .3 * s, 0, .66 * s)], .03 * s, m, 4) for q in (-1, 1)]
def wunderlampe(t, M, s):
    t.dreh([(.1, 0), (.14, .03), (.05, .08), (.05, .12), (.2, .18), (.26, .27), (.2, .36), (.08, .42), (.03, .46), (.04, .52), (.001, .56)], 'gold', 14, M @ Matrix.Scale(s, 4)); t.rohr([pt(M, q[0] * s, 0, q[1] * s) for q in ((.18, .25), (.36, .27), (.5, .38), (.58, .4))], [.09 * s, .07 * s, .045 * s, .05 * s], 'gold', 7); t.rohr([pt(M, q[0] * s, 0, q[1] * s) for q in ((-.2, .32), (-.4, .42), (-.44, .26), (-.3, .16), (-.18, .22))], .03 * s, 'gold', 5)

# ---------- Stadthäuser 7,2 x 5,4 (Dachhöhen 5/8/7/6 wie die Dächer in mwareal), begehbare Häuser, Kuppelhaus 6,6 x 6, Flachhaus 6 x 5 ----------
def haus(name, W, D, H, wand, art, kuppel=None, ao=1.6):
    t = Teil(name); t.kasten(0, 0, -.8, W + .14, D + .14, 1.4, 'sockel', .05); t.kasten(0, 0, .5, W, D, H - .5, wand, .04); y = -D / 2 - .01; zinnen(t, W + .16, D + .16, H - .1, 'alabaster1')
    [band(t, RZ(q) @ T3(0, -E / 2 - .03, H - .62), L, .44, ('kobalt', 'tuerkis', 'purpur', 'kobalt')[art], ('tuerkis', 'kobalt', 'safran', 'gold')[art]) for q, L, E in ((0, W, D), (pi / 2, D, W), (-pi / 2, D, W))]
    [t.kasten(s * (W / 2 - .1), -D / 2 + .08, .4, .34, .34, H - .9, 'alabaster1', .05) for s in (-1, 1)]; dx = (0, -1.7, 1.7, -.0)[art]; P = kiel(.78, 2.5); platte(t, T3(dx, y - .03, 0), P, .05, ('tuer1', 'tuer2')[art % 2]); fasche(t, T3(dx, y, 0), P, .26, 'alabaster1', .14); rahmen(t, T3(dx, y, 0), [(x * 1.3, z * 1.12) for x, z in P], .05, 'gold', -.05); [leiste(t, I4, dx + s * .3, y - .07, .5 + .45 * k, .12, .12, 'gold') for s in (-1, 1) for k in range(4)]; leiste(t, I4, dx, y - .07, 0, .05, 1.9, 'gold')
    for x in (-2.35, 0, 2.35):
        if abs(x - dx) > 1.5 and abs(x) < W / 2 - .7: gitterfenster(t, T3(x, y, 1.0), .42, 1.35)
    if H > 5.5:
        for x in (-2.35, 0, 2.35):
            if x == 0 and art != 2: erker(t, T3(0, y + .02, 3.5), 1.6, 1.9 if H < 7 else 2.1)
            else: gitterfenster(t, T3(x, y, 3.5), .45, 1.6)
        if H > 6.5: [gitterfenster(t, T3(x, y, 5.45), .34, 1.0, 'licht', 'alabaster1', 2) for x in (-2.35, 2.35)]
        [gitterfenster(t, RZ(s * pi / 2) @ T3(q, -W / 2 - .01, 3.4), .42, 1.5) for s in (-1, 1) for q in (-1.2, 1.2)]
    else: [gitterfenster(t, RZ(s * pi / 2) @ T3(0, -W / 2 - .01, 1.2), .5, 1.6) for s in (-1, 1)]; H > 4.6 and [gitterfenster(t, T3(x, y, 3.1), .32, 1.0, 'licht', 'alabaster1', 2) for x in (-2.35, 2.35)]
    if art in (1, 2): [t.rohr([(dx + s * 1.1, y, 2.85), (dx + s * 1.1, y - 1.2, 2.5)], .035, 'gold', 4) for s in (-1, 1)]; [t.add([(dx - 1.2 + .4 * k, y, 2.9), (dx - .8 + .4 * k, y, 2.9), (dx - .8 + .4 * k, y - 1.25, 2.5), (dx - 1.0 + .4 * k, y - 1.27, 2.28), (dx - 1.2 + .4 * k, y - 1.25, 2.5)], [(0, 1, 2, 3, 4)], ('rubin', 'elfenbein')[k % 2] if art == 1 else ('smaragd', 'elfenbein')[k % 2], False) for k in range(6)]
    ampel(t, dx + 1.25 * (1 if dx <= 0 else -1), y - .35, 2.5, .8, ('glasrot', 'glasblau', 'glasgruen', 'glasgold')[art], .4)
    if kuppel:
        for x, yy, r, m in kuppel: t.dreh([(r * 1.02, H - .1), (r * 1.02, H + r * .3)], 'alabaster1', 16, T3(x, yy, 0));  zwiebel(t, T3(x, yy, H + r * .32), r, m, 18 if r > 1.2 else 12, r > 1.2)
    t.fertig(.6, ao)
haus('haus1', 7.1, 5.3, 5.0, 'alabaster2', 0, [(-2.0, 1.1, .8, 'tuerkis')]); haus('haus2', 7.1, 5.3, 8.0, 'alabaster1', 1, [(0, .4, 1.7, 'kobalt')]); haus('haus3', 7.1, 5.3, 7.0, 'alabaster3', 2, [(2.2, 1.1, .85, 'gold')]); haus('haus4', 7.1, 5.3, 6.0, 'alabaster4', 3, [(-1.7, .6, 1.25, 'violett')])
haus('wohn1', 7.1, 5.3, 4.5, 'alabaster1', 3, [(1.9, .9, .9, 'kobalt')]); haus('wohn2', 7.1, 5.3, 4.5, 'alabaster3', 0)
haus('kuppelhaus', 6.5, 5.9, 3.7, 'alabaster1', 1, [(0, 0, 1.75, 'tuerkis')]); haus('flachhaus', 5.9, 4.9, 3.25, 'alabaster2', 0)
t = Teil('mauer'); t.kasten(0, 0, -.3, 2.8, .5, 1.85, 'alabaster1', .05); t.kasten(0, 0, -.3, 2.86, .58, .6, 'sockel', .04); band(t, T3(0, -.26, 1.05), 2.8, .34); band(t, RZ(pi) @ T3(0, -.26, 1.05), 2.8, .34); [t.add([(-1.4 + .56 * (k + .5) + a * .24, y, 1.55 + b * .42) for y in (-.12, .12) for a, b in ((-1, 0), (1, 0), (.75, .5), (0, 1), (-.75, .5))], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)] + [(i, (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)], 'alabaster1', False) for k in range(5)]; t.fertig(.65, .8)
t = Teil('hofmauer'); t.kasten(0, 0, -.4, 2.9, .95, 3.6, 'alabaster3', .05); t.kasten(0, 0, -.4, 2.96, 1.06, .9, 'sockel', .05); [band(t, RZ(q) @ T3(0, -.5, 2.7), 2.9, .4, 'purpur', 'safran') for q in (0, pi)]; [platte(t, RZ(q) @ T3(0, -.49, .7), kiel(.75, 1.7), .02, 'nische') or rahmen(t, RZ(q) @ T3(0, -.5, .7), kiel(.82, 1.8), .06, 'alabaster1') for q in (0, pi)]; [t.add([(-1.45 + .725 * (k + .5) + a * .3, y, 3.2 + b * .5) for y in (-.3, .3) for a, b in ((-1, 0), (1, 0), (.75, .5), (0, 1), (-.75, .5))], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)] + [(i, (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)], 'alabaster1', False) for k in range(4)]; t.fertig(.6, 1.2)
def bogentor(t, w, h, pf, d, wand='alabaster1'):
    """Torblock mit Kielbogenöffnung (halbe Breite w)"""
    P = kiel(w, h, 7); top = h + pf * .7; n = len(P); O = [(-w - pf, 0), (-w - pf, h * .55)] + [(-w - pf + (2 * (w + pf)) * k / (n - 5), top) for k in range(n - 4)] + [(w + pf, h * .55), (w + pf, 0)]
    for y in (-d / 2, d / 2): t.add([(x, y, z) for x, z in P + O], [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], wand, False)
    t.add([(x, y, z) for x, z in P for y in (-d / 2, d / 2)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n - 1)], 'nische', False); t.add([(x, y, z) for x, z in O for y in (-d / 2, d / 2)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n - 1)], wand, False)
    for q in (0, pi): rahmen(t, RZ(q), P, .13, 'alabaster1', -d / 2 - .02); rahmen(t, RZ(q), [(x * 1.13, z * 1.05) for x, z in P], .07, 'gold', -d / 2 - .02)
    return top
t = Teil('hoftor'); top = bogentor(t, 2.0, 4.3, .9, 1.1); band(t, T3(0, -.58, top - .45), 5.6, .4); band(t, RZ(pi) @ T3(0, -.58, top - .45), 5.6, .4); zinnen(t, 5.8, 1.2, top, 'alabaster1', I4, .7); [zwiebel(t, T3(s * 2.5, 0, top + .4), .5, 'violett', 12, False) for s in (-1, 1)]; [ampel(t, s * 1.0, 0, 2.9, .8, m, .5) for s, m in ((-1, 'glasblau'), (1, 'glasrot'))]; t.fertig(.65, 1.4)
t = Teil('hamam'); W, D = 7.9, 6.9; t.kasten(0, 0, -.5, W + .3, D + .3, .8, 'sockel', .06); t.kasten(0, 0, .3, W, D, 2.95, 'alabaster4', .05); band(t, T3(0, -D / 2 - .03, 2.6), W, .5, 'tuerkis', 'kobalt'); [band(t, RZ(s * pi / 2) @ T3(0, -W / 2 - .03, 2.6), D, .5, 'tuerkis', 'kobalt') for s in (-1, 1)]; zinnen(t, W + .1, D + .1, 3.2, 'alabaster1')
P = kiel(.95, 2.7); platte(t, T3(0, -D / 2 - .04, .3), P, .05, 'tuer2'); [rahmen(t, T3(0, -D / 2 - .06, .3), [(x * q, z * (1 + (q - 1) * .4)) for x, z in P], r, m) for q, r, m in ((1.1, .11, 'alabaster1'), (1.32, .06, 'gold'))]; [gitterfenster(t, T3(x, -D / 2 - .02, 1.0), .45, 1.3, 'dampflicht') for x in (-2.6, 2.6)]
t.dreh([(2.75, 3.1), (2.75, 3.7), (2.6, 3.8)], 'alabaster1', 26); t.dreh([(2.6, 3.8), (2.55, 4.4), (2.2, 5.2), (1.6, 5.85), (.8, 6.25), (.001, 6.4)], 'tuerkis', 26); [t.kugel(cos(a) * r, sin(a) * r, z, .17, .17, .12, 'dampflicht', 8, 5) for r, z, n, o in ((2.36, 4.8, 12, 0), (1.85, 5.6, 9, .3), (1.05, 6.12, 6, .1)) for a, _, _ in kreis(n, 1, o)]; t.dreh([(.3, 6.35), (.35, 6.5), (.1, 6.7), (.04, 7.4)], 'gold', 10); [zwiebel(t, T3(x, y, 3.6), .6, 'kobalt', 12, False) for x in (-3.2, 3.2) for y in (-2.7, 2.7)]; t.fertig(.65, 1.4)

# ---------- Palast (26 x 9 um den Ursprung, Portal bei y -4.8, Säulen bei y -9, Türme ±14/±4.5) ----------
t = Teil('palast'); t.kasten(0, 0, -.6, 26.5, 9.5, 1.2, 'sockel', .08); t.kasten(0, 0, .5, 26, 9, 7.5, 'alabaster1', .08); zinnen(t, 26.2, 9.2, 8, 'alabaster1', I4, .9)
band(t, T3(0, -4.55, 7.2), 26, .7); band(t, T3(0, -4.55, 3.9), 26, .4, 'purpur', 'safran'); [band(t, RZ(s * pi / 2) @ T3(0, -13.05, 7.2), 9, .7) for s in (-1, 1)]
G = ('glasrot', 'glasgruen', 'glasblau', 'glasgold')
for i in range(12):   # Juwelenfenster, eines unvollendet
    x = (-11.9 + 1.5 * (i % 6)) * 1 if i < 6 else 11.9 - 1.5 * (i % 6); M = T3(x, -4.52, 4.7); P = kiel(.48, 2.1, 5); platte(t, M @ T3(0, -.03, 0), P, .02, G[i % 4] if i != 11 else 'nische'); fasche(t, M, P, .26, 'gold', .1); [t.kasten(0, -.06, z, .8, .03, .05, 'gold', .001, M) for z in (.5, 1.0)]; t.kasten(0, -.06, 0, .05, .03, 1.9, 'gold', .001, M)
for x in (-11, -8.2, -5.8, 5.8, 8.2, 11): gitterfenster(t, T3(x, -4.52, 1.1), .62, 2.3)
t.kasten(0, -4.9, 0, 8.6, 1.3, 8.8, 'alabaster1', .08); band(t, T3(0, -5.58, 8.1), 8.4, .6, 'tuerkis', 'kobalt'); zinnen(t, 8.8, 1.5, 8.8, 'alabaster1', T3(0, -4.9, 0), .7); P = kiel(2.5, 7.0, 9); platte(t, T3(0, -5.58, 0), P, .04, 'kobalt'); [rahmen(t, T3(0, -5.6, 0), [(a * q, b * (1 + (q - 1) * .3)) for a, b in P], r, m) for q, r, m in ((1.06, .18, 'gold'), (1.22, .1, 'alabaster1'), (1.36, .07, 'gold'))]
[t.add([(cos(a) * r1, -5.63, 5.0 + sin(a) * r1) for a, r1 in ((b - .16, .5), (b, .3), (b + .16, .5), (b, 1.15))], [(0, 1, 2, 3)], ('gold', 'tuerkis')[k % 2], False) for k, (b, _, _) in enumerate(kreis(16))]; t.dreh([(.32, 0), (.001, .06)], 'glasgold', 14, T3(0, -5.62, 5.0) @ RX, False); P = kiel(1.5, 3.9, 6); platte(t, T3(0, -5.66, 0), P, .04, 'tuer1'); rahmen(t, T3(0, -5.68, 0), [(a * 1.08, b * 1.03) for a, b in P], .1, 'gold'); t.kasten(0, -5.72, 0, .07, .05, 3.3, 'gold', .001); [t.kugel(s * q, -5.72, .6 + .55 * k, .07, .05, .07, 'gold', 6, 4) for s in (-1, 1) for q in (.4, .9) for k in range(5)]
t.dreh([(5.0, 8), (5.0, 9.6), (5.2, 9.7), (5.2, 9.95), (4.9, 10)], 'alabaster1', 32); [platte(t, RZ(a) @ T3(0, -5.02, 8.3), kiel(.32, 1.2, 4), .03, 'licht') for a, _, _ in kreis(20)]; zwiebel(t, T3(0, 0, 10.0), 5.0, 'gold2', 36, True, .7, False)
for s in (-1, 1): t.dreh([(2.3, 8), (2.3, 9.0), (2.45, 9.1), (2.3, 9.2)], 'alabaster1', 22, T3(s * 9, 0, 0)); [platte(t, T3(s * 9, 0, 0) @ RZ(a) @ T3(0, -2.32, 8.15), kiel(.2, .75, 3), .03, 'licht') for a, _, _ in kreis(12)]; zwiebel(t, T3(s * 9, 0, 9.2), 2.35, 'kobalt', 24); [zwiebel(t, T3(s * 3.6, -4.9, 9.4), .7, 'tuerkis', 14, False)]
def schlank(t, x, y, h, kup='kobalt', r=.95):
    """Schlanker Laternenturm mit Galerie"""
    M = T3(x, y, 0); t.dreh([(r * 1.5, -.5), (r * 1.45, 1.0), (r * 1.1, 1.4)], 'sockel', 8, M, False); t.dreh([(r * 1.05, 1.3), (r * .92, h * .7)], 'alabaster1', 16, M); [t.dreh([(r * q, z), (r * q, z + .28)], 'tuerkis', 16, M) or t.dreh([(r * q * 1.03, z + .28), (r * q * 1.03, z + .36)], 'gold', 16, M) for z, q in ((h * .25, 1.03), (h * .48, .99))]
    t.dreh([(r * .92, h * .68), (r * 1.45, h * .74), (r * 1.5, h * .77), (r * .9, h * .77)], 'alabaster1', 16, M); [t.rohr([pt(M, *PO(a, r * 1.42, h * .77)), pt(M, *PO(a, r * 1.42, h * .77 + .7))], .035, 'gold', 4) for a, _, _ in kreis(12)]; t.rohr([pt(M, *PO(2 * pi * i / 16, r * 1.42, h * .77 + .7)) for i in range(17)], .05, 'gold', 4)
    t.dreh([(r * .75, h * .77), (r * .72, h * .95), (r * .95, h * .97), (r * .95, h)], 'alabaster1', 14, M); [platte(t, M @ RZ(a) @ T3(0, -r * .75, h * .79), kiel(r * .2, h * .13, 3), .03, 'licht') for a, _, _ in kreis(6)]; [platte(t, M @ RZ(a) @ T3(0, -r * .99, h * .36), kiel(r * .16, 1.0, 3), .03, 'licht') for a in (0, pi / 2, -pi / 2)]; zwiebel(t, M @ T3(0, 0, h), r * .95, kup, 14)
[schlank(t, s * 14, y, 13, 'kobalt') for s in (-1, 1) for y in (-4.5, 4.5)]
for i in range(6):   # Säulengang vor dem Palast
    x = -12 + 4.8 * i; t.dreh([(.55, -.3), (.55, .3), (.4, .5), (.3, .7), (.26, 3.0), (.42, 3.4), (.55, 3.6)], 'elfenbein', 12, T3(x, -9, 0)); t.dreh([(.31, 1.5), (.33, 1.6), (.31, 1.7)], 'gold', 12, T3(x, -9, 0)); t.dreh([(.2, 3.6), (.5, 3.85), (.55, 4.0), (.4, 3.95)], 'gold', 12, T3(x, -9, 0)); t.dreh([(.3, 3.9), (.34, 4.2), (.16, 4.6), (.001, 4.95)], 'lampe', 9, T3(x, -9, 0))
t.kasten(0, -7.0, -.4, 5.2, 2.8, .62, 'alabaster4', .05); t.add([(-1.1, -5.7, .25), (1.1, -5.7, .25), (1.1, -8.5, .25), (-1.1, -8.5, .25)], [(0, 1, 2, 3)], 'rubin', False); t.fertig(.7, 2.2)
t = Teil('lampenturm'); schlank(t, 0, 0, 11.5, 'violett'); t.fertig(.65, 1.5)

# ---------- Schatzhöhle: Felszacken mit Kristalladern, Baum mit Edelsteinfrüchten, Schatzhaufen ----------
t = Teil('felszacke'); rl = random.Random(5); S = []; n = 12; k = 6
for j in range(k + 1):
    u = j / k; r = 3.2 * (1 - u) ** .7 + .25; [S.append((cos(2 * pi * i / n) * r * rl.uniform(.82, 1.15) + u * .7, sin(2 * pi * i / n) * r * rl.uniform(.8, 1.1), -1.5 + 8.2 * u + rl.uniform(-.3, .3))) for i in range(n)]
t.add(S, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(k) for i in range(n)] + [tuple(range(k * n, k * n + n))], 'fels', False); [t.kristall(cos(a) * r, sin(a) * r, z, .28 * s, 1.3 * s, m, 6, .6 * cos(a), a) for a, r, z, s, m in ((-1.6, 2.8, .1, 1.2, 'glasblau'), (-1.2, 2.9, -.1, .8, 'glasviolett'), (-2.2, 2.7, .3, .9, 'glasviolett'), (.4, 2.4, 1.6, 1.0, 'glasblau'), (2.6, 2.3, 1.8, 1.1, 'glasrot'))]; t.fertig(.6, 2)
t = Teil('edelbaum'); dornast(t, [(0, 0, -.2), (.12, .05, .8), (-.08, 0, 1.6), (.05, 0, 2.2)], .26, .13, 7, 0, I4, 'silberrinde')
for a, l, z in ((.2, 1.2, 2.7), (1.5, 1.1, 3.1), (2.8, 1.25, 2.6), (4.1, 1.1, 3.2), (5.3, 1.2, 2.8)):
    x, y = cos(a) * l, sin(a) * l; dornast(t, [(0, 0, 1.7), (x * .55, y * .55, z - .35), (x, y, z)], .1, .03, 6, 0, I4, 'silberrinde'); laub(t, x, y, z + .15, .7, .7, .5, 'jadeblatt', 22, .28)
    for q in range(3): b = a + q * 2.1; px, py, pz = x + cos(b) * .5, y + sin(b) * .5, z - .32 - .1 * q; t.rohr([(px, py, pz + .4), (px, py, pz + .2)], .012, 'gold', 3); t.dreh([(.001, -.2), (.15, .02), (.11, .16), (.001, .2)], 'plane', 6, T3(px, py, pz), False)
laub(t, 0, 0, 3.4, .8, .8, .55, 'jadeblatt', 26, .3); t.fertig(.7, 1)
t = Teil('schatz'); t.dreh([(1.5, -.1), (1.3, .22), (.9, .5), (.4, .75), (.001, .85)], 'gold2', 16, None, False); [t.dreh([(.12, 0), (.12, .03), (.001, .035)], 'gold', 8, T3(cos(i * 2.4) * (.3 + .11 * i % 1.4), sin(i * 2.4) * (.3 + .11 * i % 1.4), .85 - .52 * (.3 + .11 * i % 1.4)) @ KX(.4 * cos(i)) @ KY(.4 * sin(i)), False) for i in range(34)]; [t.dreh([(.001, 0), (.13, .12), (.09, .22), (.001, .23)], m, 6, T3(x, y, z), False) for x, y, z, m in ((.5, -.6, .45, 'glasrot'), (-.4, -.8, .35, 'glasgruen'), (.9, .1, .35, 'glasblau'), (-.8, .2, .4, 'glasviolett'))]; krug(t, T3(-.9, -.7, .0) @ KX(.35), .8, 'gold', 'rubin'); wunderlampe(t, T3(.1, -.15, .72) @ RZ(.4), 1.0); t.fertig(.8, .5)

# ---------- Basar, Oase, Lager des Zauberers, Hof ----------
t = Teil('segel'); [t.rohr([(x, y, -.2), (x, y, 4.7)], .1, 'holz', 7) or t.kugel(x, y, 4.8, .16, .16, .2, 'gold', 8, 6) for x in (-10, 0, 10) for y in (-4, 4)]
for i, (m, m2) in enumerate((('rubin', 0), ('safran', 0), ('tuerkisseide', 0), ('purpurseide', 0))): x = -7.5 + 5 * i; stoffbahn(t, (x, -4, 4.5), (x, 4, 4.5), 3.6, m, .8, 10)
[t.rohr(bogen((-10, y, 4.55), (-6, y, 4.1), (6, y, 4.1), (10, y, 4.55), 16), .03, 'seil', 3) for y in (-4, 4)]
for i in range(9): ampel(t, -8.8 + 2.2 * i, (-4, 0, 4)[i % 3] * .98, 3.25 + .25 * (i % 2), .95, G[i % 4], .75)
t.fertig(.85, 1)
for nm, a, b in (('teppich', 'plane', 'safran'),): t = Teil(nm); teppich(t, I4, 2.6, 1.7, a, b); t.fertig(1, .5)
t = Teil('flugteppich'); teppich(t, T3(0, 0, 0), 3.0, 1.8, 'purpurseide', 'safran', .16); [t.rohr([(sx * 1.5, sy * .85, .03), (sx * 1.7, sy * .95, -.28)], [.03, .06], 'gold', 5) for sx in (-1, 1) for sy in (-1, 1)]; t.fertig(1, .5)
t = Teil('kruege'); krug(t, T3(0, 0, 0), 1.1); krug(t, T3(.95, .35, 0), .85, 'kobalt', 'gold'); krug(t, T3(.2, .9, 0), .7, 'elfenbein', 'tuerkis'); t.fertig(.75, .5)
t = Teil('spinnrad'); [t.rohr([(cos(a) * .62, 0, .85 + sin(a) * .62), (-cos(a) * .62, 0, .85 - sin(a) * .62)], .025, 'holz', 4) for a in [pi * k / 5 for k in range(5)]]; t.rohr([(cos(a) * .64, 0, .85 + sin(a) * .64) for a in [2 * pi * k / 20 for k in range(21)]], .055, 'holz', 6); [t.rohr([(x, y, 0), (0, y * .7, .88)], .05, 'holz', 5) for x in (-.45, .45) for y in (-.2, .2)]; t.kasten(.95, 0, .3, 1.1, .3, .1, 'holz', .02); [t.rohr([(1.4, y, 0), (1.3, y * .6, .35)], .04, 'holz', 4) for y in (-.14, .14)]; t.dreh([(.1, .4), (.16, .6), (.05, .95)], 'elfenbein', 8, T3(1.3, 0, 0)); t.fertig(.8, .4)
t = Teil('palme'); P = bogen((0, 0, -.3), (.2, 0, 1.6), (-.1, .1, 3.4), (.45, .1, 5.0), 9); t.rohr(P, [.3, .26, .24, .22, .21, .2, .19, .18, .18, .2], 'palmrinde', 8); [t.dreh([(.25 - .008 * k, -.05), (.3 - .008 * k, .06), (.2, .1)], 'palmrinde', 8, T3(*P[k]), False) for k in range(1, 9)]
for i in range(11): wedel(t, T3(.45, .1, 5.0) @ RZ(i * 2 * pi / 11 + .2) @ KY(-.35 if i % 2 else .02), 2.9 if i % 2 else 2.5, .5, 'palmblatt', 6, 1.1)
[t.rohr([(.45 + cos(a) * .2, .1 + sin(a) * .2, 4.95), (.45 + cos(a) * .4, .1 + sin(a) * .4, 4.6)], .02, 'safran', 3) or [t.kugel(.45 + cos(a) * (.4 + .05 * q), .1 + sin(a) * .4, 4.6 - .1 * q, .07, .07, .1, 'dattel', 5, 4) for q in range(4)] for a in (.3, 1.9, 3.6, 5.0)]; t.fertig(.7, 1)
t = Teil('kissen'); [t.kugel(x, y, .2, .55, .5, .22, m, 12, 7) or [t.kugel(x + sx * .48, y + sy * .42, .2, .06, .06, .06, 'gold', 5, 4) for sx in (-1, 1) for sy in (-1, 1)] for x, y, m in ((-1.3, 0, 'rubin'), (0, .3, 'tuerkisseide'), (1.3, -.1, 'safran'))]; t.dreh([(.3, 0), (.5, .3), (.62, .42), (.6, .48), (.001, .48)], 'gold', 14, T3(.1, -1.0, 0)); krug(t, T3(.1, -1.0, .48), .35, 'kobalt', 'gold'); t.fertig(.8, .3)
t = Teil('zelt'); n = 12; R = [(cos(a) * 2.55, sin(a) * 2.55) for a, _, _ in kreis(n, 1, pi / 12 - pi / 2)]
for i in range(n):
    (x0, y0), (x1, y1) = R[i], R[(i + 1) % n]; m = 'plane' if i % 2 else 'sternstoff'; f = lambda x, y, q, z: (x * q, y * q, z); i != n - 1 and t.add([f(x0, y0, 1, 0), f(x1, y1, 1, 0), f(x1, y1, .98, 1.5), f(x0, y0, .98, 1.5)], [(0, 1, 2, 3)], m, False)
    t.add([f(x0, y0, 1.08, 1.45), f(x1, y1, 1.08, 1.45), f(x1, y1, .5, 2.35), f(x0, y0, .5, 2.35)], [(0, 1, 2, 3)], m, False); t.add([f(x0, y0, .5, 2.35), f(x1, y1, .5, 2.35), f(x1, y1, .14, 3.3), f(x0, y0, .14, 3.3)], [(0, 1, 2, 3)], m, False); t.rohr([f(x0, y0, 1.08, 1.45), f(x0, y0, .5, 2.35), f(x0, y0, .14, 3.3)], .035, 'gold', 4); t.add([f(x0, y0, 1.09, 1.47), f(x1, y1, 1.09, 1.47), f((x0 + x1) / 2, (y0 + y1) / 2, 1.1, 1.1)], [(0, 1, 2)], 'gold', False)
t.kugel(0, 0, 3.4, .4, .4, .3, 'gold', 10, 7); t.rohr([(0, 0, 3.5), (0, 0, 4.2)], .04, 'gold', 5); t.kugel(0, 0, 4.25, .13, .13, .18, 'glasviolett', 8, 6); t.fertig(.7, 1)
t = Teil('globus'); t.dreh([(.6, -.1), (.55, .1), (.2, .2), (.1, .8), (.2, .95)], 'gold', 12); t.kugel(0, 0, 1.65, .66, .66, .66, 'nachtglas', 20, 12); [t.rohr([pt(T3(0, 0, 1.65) @ KX(b) @ KY(c), cos(a) * .82, sin(a) * .82, 0) for a in [2 * pi * k / 26 for k in range(27)]], .03, 'gold', 4) for b, c in ((0, 0), (1.57, 0), (.5, .6))]; [t.kugel(sin(p) * cos(q) * .67, sin(p) * sin(q) * .67, 1.65 + cos(p) * .67, .035, .035, .035, 'licht', 4, 3) for p, q in [(acos_, i * 2.4) for i, acos_ in enumerate([.3 + .13 * k for k in range(20)])]]; t.fertig(.85, .5)
t = Teil('fernrohr'); [t.rohr([(cos(a) * .6, sin(a) * .6, 0), (0, 0, 1.4)], .045, 'holz', 5) for a in (-1.57, .5, 2.6)]; M = T3(0, 0, 1.5) @ RZ(.5) @ KX(-.75); [t.dreh(p, m, 14, M @ RX) for p, m in (([(.09, -.8), (.1, -.1)], 'gold'), ([(.14, -.1), (.15, .5)], 'kobalt'), ([(.17, .45), (.19, 1.1), (.22, 1.15), (.16, 1.12)], 'gold'))]; t.fertig(.85, .5)
t = Teil('karren'); t.kasten(0, 0, .55, 3.0, 1.5, .16, 'holz', .03); [t.kasten(0, y, .71, 3.0, .08, .3, 'holz', .02) for y in (-.72, .72)]; [t.rohr([(x + cos(a) * .5, y, .5 + sin(a) * .5) for a in [2 * pi * k / 16 for k in range(17)]], .06, 'holz', 5) or [t.rohr([(x + cos(a) * .5, y, .5 + sin(a) * .5), (x - cos(a) * .5, y, .5 - sin(a) * .5)], .03, 'gold', 4) for a in (0, pi / 3, 2 * pi / 3)] for x in (-.9, .9) for y in (-.85, .85)]; [wunderlampe(t, T3(-1.1 + .55 * k, -.25 + .5 * (k % 2), .71) @ RZ(.7 * k), .9) for k in range(5)]; [t.rohr([(x, .6, .7), (x, .6, 2.6)], .05, 'holz', 5) for x in (-1.4, 1.4)]; t.rohr([(-1.4, .6, 2.55), (1.4, .6, 2.55)], .05, 'holz', 5); [ampel(t, -1.0 + .67 * k, .6, 1.85, .85, G[k], .4) for k in range(4)]; t.fertig(.78, .7)
t = Teil('saecke'); [t.dreh([(.34, -.05), (.48, .2), (.46, .5), (.3, .66), (.36, .74)], 'sackleinen', 10, T3(x, y, 0)) or t.dreh([(.33, .68), (.18, .84), (.001, .92)], m, 10, T3(x, y, 0)) for x, y, m in ((0, 0, 'safran'), (1.1, .1, 'gewuerzrot'), (2.2, -.05, 'dattel'), (.1, 1.0, 'jadeblatt'), (1.2, 1.1, 'safran'), (2.25, .95, 'elfenbein'))]; t.fertig(.7, .4)
t = Teil('truhen'); [t.kasten(x, y, z, a, b, c, m, .05, None) or [t.kasten(x + q * a * .3, y, z - .01, .1, b + .05, c + .03, 'gold', .01) for q in (-1, 1)] for x, y, z, a, b, c, m in ((0, 0, 0, 1.5, 1.4, 1.1, 'holz'), (1.45, 1.35, 0, 1.0, 1.0, .85, 'holz'), (-.1, .05, 1.1, 1.0, .9, .6, 'purpur'))]; t.fertig(.7, .5)

# ---------- Standardteile ----------
t = Teil('tor')
for s in (-1, 1):
    M = T3(s * 4.3, 0, 0); t.dreh([(1.25, -.5), (1.25, .5), (1.0, .8)], 'sockel', 8, M, False, pi / 8); t.dreh([(.95, .7), (.85, 5.2)], 'alabaster1', 8, M, False, pi / 8); [t.dreh([(r, z), (r, z + .5)], m, 8, M, False, pi / 8) for r, z, m in ((.96, 1.6, 'kobalt'), (.93, 3.4, 'tuerkis'))]; [t.dreh([(r, z), (r, z + .08)], 'gold', 8, M, False, pi / 8) for r, z in ((.99, 1.55), (.99, 2.1), (.96, 3.35), (.96, 3.9))]; t.dreh([(.85, 5.1), (1.3, 5.6), (1.3, 5.85), (.8, 5.85)], 'alabaster1', 8, M, False, pi / 8); [platte(t, M @ RZ(a) @ T3(0, -.82, 5.95), kiel(.2, .8, 3), .02, 'licht') for a, _, _ in kreis(8)]; t.dreh([(.78, 5.85), (.78, 6.9), (1.0, 7.0), (.9, 7.1)], 'alabaster1', 16, M); zwiebel(t, M @ T3(0, 0, 7.1), .98, 'kobalt', 18, True, 1.0, False)
P = [(x, 4.6 + z) for x, z in kiel(3.35, 5.4, 8)[2:-2]]; P = [(x, z - 1.4) for x, z in P]; Q = [(x * 1.16, z + .75 * (1 - abs(x) / 3.4) + .25) for x, z in P]; n = len(P)
for y in (-.42, .42): t.add([(x, y, z) for x, z in P + Q], [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], 'kobalt', False)
t.add([(x, y, z) for x, z in P for y in (-.42, .42)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n - 1)], 'elfenbein', False); [rahmen(t, I4, C, r, 'gold', y) for C, r in ((P, .12), (Q, .15)) for y in (-.44, .44)]
for i in range(1, n - 1): x = (P[i][0] + Q[i][0]) / 2; z = (P[i][1] + Q[i][1]) / 2; [t.dreh([(.17, 0), (.001, .06)], ('tuerkis', 'elfenbein')[i % 2], 4, T3(x, y, z) @ (RX if y < 0 else KX(-pi / 2)), False) for y in (-.43, .43)]
top = max(z for _, z in Q); wunderlampe(t, T3(-.05, 0, top + .05), 2.4); t.kugel(1.35, 0, top + 1.35, .14, .14, .3, 'glasgold', 7, 6); [ampel(t, x, 0, z, s, m, l) for x, z, s, m, l in ((0, 5.6, 1.7, 'glasgold', 1.6), (-1.35, 5.3, 1.1, 'glasblau', 1.3), (1.35, 5.3, 1.1, 'glasrot', 1.3))]; t.fertig(.72, 1.8)
t = Teil('portal'); P = kiel(1.35, 3.6, 7); platte(t, T3(0, 0, .15), P, .1, 'schimmer'); platte(t, RZ(pi) @ T3(0, 0, .15), P, .1, 'schimmer'); [t.rohr([(x * q, 0, .15 + z * (1 + (q - 1) * .4)) for x, z in P], r, m, 6) for q, r, m in ((1.04, .13, 'gold'), (1.22, .16, 'kobalt'), (1.4, .09, 'gold'))]; t.kasten(0, 0, -.25, 4.2, 1.2, .42, 'alabaster1', .06); t.kasten(0, 0, .1, 3.6, .9, .1, 'gold', .02); [zwiebel(t, T3(s * 1.85, 0, .5), .28, 'tuerkis', 10, False) for s in (-1, 1)]; t.kugel(0, 0, 4.15, .2, .2, .28, 'glasrot', 8, 6); t.fertig(.85, .6)
t = Teil('tafel'); t.kasten(0, 0, -.2, 1.3, .6, .45, 'sockel', .04); P = kiel(.62, 1.75, 5); platte(t, T3(0, -.02, .25), P, .24, 'alabaster1'); platte(t, RZ(pi) @ T3(0, 0, .25), P, .2, 'alabaster1'); rahmen(t, T3(0, -.14, .25), P, .05, 'gold'); [t.kasten(0, -.15, .55 + .14 * k, .75 - .1 * (k % 3), .02, .05, 'kobalt', .001) for k in range(6)]; t.fertig(.8, .5)
t = Teil('laterne'); t.dreh([(.34, -.1), (.34, .14), (.18, .3), (.1, .5), (.07, 2.9), (.12, 3.0), (.05, 3.1)], 'gold', 8, None, False); [t.dreh([(.12, z), (.14, z + .08), (.12, z + .16)], 'kobalt', 8) for z in (.9, 1.8)]; t.rohr(bogen((0, 0, 2.95), (0, 0, 3.55), (.7, 0, 3.6), (.7, 0, 3.0), 8), .045, 'gold', 5); ampel(t, .7, 0, 2.45, 1.35, 'lampe', .2); t.kugel(0, 0, 3.15, .09, .09, .12, 'gold', 7, 5); t.fertig(.85, .8)
t = Teil('zerbrich'); krug(t, I4, .95, 'ton', 'tuerkis'); t.fertig(.8, .4)
t = Teil('sprung'); t.dreh([(1.05, -.2), (1.36, -.05), (1.42, .1), (1.3, .2)], 'plane', 24); t.dreh([(1.3, .2), (.9, .24), (.001, .26)], 'kobalt', 24); [t.add([(cos(a - .13) * .5, sin(a - .13) * .5, .255), (cos(a) * 1.15, sin(a) * 1.15, .235), (cos(a + .13) * .5, sin(a + .13) * .5, .255), (cos(a) * .3, sin(a) * .3, .265)], [(0, 1, 2, 3)], 'gold', False) for a, _, _ in kreis(10)]; t.dreh([(.26, .25), (.16, .33), (.001, .35)], 'glasgold', 12); [t.kugel(cos(a) * 1.42, sin(a) * 1.42, .02, .09, .09, .13, 'gold', 6, 4) for a, _, _ in kreis(12)]; t.fertig(.9, .3)
t = Teil('stand'); t.kasten(0, 0, 0, 2.9, 1.3, .9, 'holz', .04); band(t, T3(0, -.68, .25), 2.8, .45); [t.rohr([(x, y, 0), (x, y, 2.6)], .05, 'gold', 6) for x in (-1.45, 1.45) for y in (-.65, .65)]
n = 8; [t.add([(-1.7 + 3.4 * i / n, y, z + .55 * sin(pi * i / n)) for y, z in ((.85, 2.6), (-.95, 2.5), (-1.0, 2.25))for i in range(n + 1)], [(q * (n + 1) + i, q * (n + 1) + i + 1, (q + 1) * (n + 1) + i + 1, (q + 1) * (n + 1) + i) for q in (0, 1) for i in range(k, n, 2)], m, False) for k, m in ((0, 'plane'), (1, 'elfenbein'))]; t.rohr([(-1.7 + 3.4 * i / n, -1.0, 2.25 + .55 * sin(pi * i / n)) for i in range(n + 1)], .04, 'gold', 4)
[t.dreh([(.2, 0), (.26, .12)], 'gold', 9, T3(-1.05 + .7 * k, -.25, .9)) or t.dreh([(.24, .1), (.1, .32), (.001, .38)], m, 9, T3(-1.05 + .7 * k, -.25, .9)) for k, m in enumerate(('safran', 'gewuerzrot', 'jadeblatt', 'purpur'))]; [ampel(t, x, -.75, 1.95, .7, m, .5) for x, m in ((-.95, 'glasblau'), (0, 'glasgold'), (.95, 'glasrot'))]; krug(t, T3(.9, .3, .9), .5, 'kobalt', 'gold'); t.fertig(.78, .8)

# ---------- Kulisse: Dünen, Kuppelstadt im Mondlicht, riesiger Vollmond ----------
t = Teil('landmark'); rl = random.Random(9); t.dreh([(24, 0), (.01, .1)], 'fernmond', 48, T3(-34, 74, 82) @ RX, False); [t.dreh([(r, 0), (.01, .05)], 'fernmond2', 16, T3(x, 73.6, z) @ RX, False) for x, z, r in ((-42, 90, 4.5), (-28, 78, 6), (-38, 70, 3.2), (-22, 92, 2.6), (-46, 78, 2.4))]
for y, m, z0, A, w, ph in ((68, 'duene1', 30, 9, .03, 0), (44, 'duene3', 13, 7, .038, 4)):
    f = lambda x: z0 + A * sin(x * w + ph) + 2.5 * sin(x * w * 2.7 + ph); X = [-200 + 400 * i / 50 for i in range(51)]; [t.add([(a, y, -40), (b, y, -40), (b, y, f(b)), (a, y, f(a))], [(0, 1, 2, 3)], m, False) for a, b in zip(X, X[1:])]
def fkuppel(t, x, y, z, r, m): t.add([(x + a * r, y, z + b * r) for a, b in ((-.86, 0), (.86, 0), (1.03, .4), (.9, .85), (.5, 1.3), (.12, 1.7), (0, 2.5), (-.12, 1.7), (-.5, 1.3), (-.9, .85), (-1.03, .4))], [tuple(range(11))], m, False)
for i in range(46):   # Stadt der tausend Kuppeln
    x = -170 + 7.6 * i + rl.uniform(-2, 2); q = 1 - abs(x - 20) / 230; h = rl.uniform(9, 20) + 22 * q * q; w = rl.uniform(4.5, 9); y = 60 - (i % 3) * 3; m = ('fernwand1', 'fernwand2', 'fernwand3')[i % 3]
    t.add([(x - w / 2, y, 5), (x + w / 2, y, 5), (x + w / 2, y, 18 + h), (x - w / 2, y, 18 + h)], [(0, 1, 2, 3)], m, False)
    if i % 4 == 1: t.add([(x - 1.4, y - .5, 15), (x + 1.4, y - .5, 15), (x + 1.1, y - .5, 34 + h), (x - 1.1, y - .5, 34 + h)], [(0, 1, 2, 3)], m, False); t.add([(x - 2.2, y - .6, 30 + h), (x + 2.2, y - .6, 30 + h), (x + 2.2, y - .6, 31 + h), (x - 2.2, y - .6, 31 + h)], [(0, 1, 2, 3)], 'ferngold', False); fkuppel(t, x, y - .5, 34 + h, 1.9, 'ferngold')
    else: fkuppel(t, x, y, 18 + h, w * .46, ('fernkuppel1', 'ferngold', 'fernkuppel2')[i % 3])
    for k in range(5): a, b = rl.uniform(-.35, .35) * w, 20 + rl.uniform(.2, .85) * h; t.add([(x + a - .35, y - .7, b), (x + a + .35, y - .7, b), (x + a + .35, y - .7, b + 1), (x + a, y - .7, b + 1.6), (x + a - .35, y - .7, b + 1)], [(0, 1, 2, 3, 4)], 'fernlicht', False)
t.fertig(1, 1)
schreiben(ziel('aladdin'))
