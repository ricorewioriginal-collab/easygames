#!/usr/bin/env python3
"""AERU – Meeresbewohner (Reich 5): Riffvolk, Tiefenvolk, Flutkönigin, Fische, Qualle, Kugelfisch, Rochen.
   Aufruf: python3 tools/aeru/meer.py [namen …]  →  aeru/assets/mon/<id>.bin"""
import sys
from drachen import Mon, S, Co, PI, TAU, lerpc, ringe
REG = {}
def mon(f): REG[f.__name__] = f; return f

def faecher(m, root, a0, a1, l, n, col, strahl, b, ebene='zy', g=1, z=0):
    """Flosse: Fächer aus Strahlen mit Haut, Winkel a0..a1 in der Ebene"""
    tips = []
    for i in range(n):
        a = a0 + (a1 - a0) * i / (n - 1); q = l * (1 - .28 * abs(i / (n - 1) - .45))
        d = (0, S(a) * q, Co(a) * q) if ebene == 'zy' else (g * Co(a) * q, S(a) * q, z * q)
        tips.append(tuple(r + e for r, e in zip(root, d)))
    m.wing(root, tips, col, b, strahl, .12)

def meerling(id, haut, bauch, flosse, strahl, kleid, kleid2, schmuck='#ffd060', ey='#2a8ab0', dick=1.0, size=1.5, kamm=3, licht=None, punkte=None, gross=1.0, extra=None, hemd='muschel'):
    m = Mon(id, 'biped', .0165, .05, rough=.0015); m.meta['size'] = size; m.meta['uv'] = 2.2; D = dick
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .5, 0)); m.bone('head', 'body', (0, .98, .01)); m.bone('jaw', 'head', (0, 1.02, .12))
    m.ell((0, .62, 0), (.21 * D, .27, .18 * D), haut, 'body', L='scale', m=.08, ro=.4); m.ell((0, .6, .07 * D), (.155 * D, .22, .13 * D), bauch, 'body', L='leather', ro=.5, k=.03); m.cap((0, .8, 0), (0, .98, .01), .12 * D, .1, haut, 'body', L='scale', m=.08, ro=.4)
    H = 1.2
    m.ell((0, H, 0), (.245, .225, .225), haut, 'head', L='scale', m=.08, ro=.38); m.ell((0, H - .09, .07), (.2, .12, .17), bauch, 'head', L='leather', ro=.45, k=.05); m.ell((0, H - .16, .1), (.12, .05, .1), bauch, 'jaw', L='leather', ro=.45, k=.03)
    m.horn([(-.09, H - .09, .222), (-.04, H - .122, .238), (.04, H - .122, .238), (.09, H - .09, .222)], .013, lerpc(haut, '#5a1a2a', .55), 'head', .013, 7)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.ell((g * .125, H + .055, .135), (.095, .1, .08), haut, 'head', L='scale', k=.03); m.eye((g * .125, H + .06, .168), .082, ey, 'head', (g * .28, .02, 1)); m.cap((g * .05, H + .15, .2), (g * .2, H + .165, .16), .016, .01, lerpc(haut, '#101020', .35), 'head', L='plain', k=.012)
        m.ell((g * .16, H - .05, .165), (.04, .028, .02), lerpc(haut, '#ff7a8a', .35), 'head', L='plain', k=.02)
        faecher(m, (g * .225, H + .02, -.02), -.5, 1.0, .25, 5, flosse, strahl, 'head', 'xy', g, -.25)
        sh, el, ha = (g * .2 * D, .82, 0), (g * (.2 * D + .13), .64, .03), (g * (.2 * D + .1), .5, .17)
        m.bone('a' + s + '1', 'body', sh); m.bone('a' + s + '2', 'a' + s + '1', el); m.cap(sh, el, .062, .05, haut, 'a' + s + '1', L='scale', m=.08, ro=.4, k=.03); m.cap(el, ha, .05, .042, haut, 'a' + s + '2', L='scale', m=.08, ro=.4, k=.02); m.ell(ha, (.055, .05, .055), haut, 'a' + s + '2', L='scale', k=.02)
        for k in (-1, 0, 1): m.cap((ha[0] + k * .025, ha[1] - .01, ha[2] + .03), (ha[0] + k * .042, ha[1] - .025, ha[2] + .085), .018, .011, flosse, 'a' + s + '2', L='leather', k=.008)
        faecher(m, (el[0], el[1], el[2] - .03), 2.3, 3.7, .17, 4, flosse, strahl, 'a' + s + '2')
        hp, kn, ft = (g * .1 * D, .42, 0), (g * .125 * D, .22, .03), (g * .125 * D, .06, .02); m.bone('l' + s + '1', 'body', hp); m.bone('l' + s + '2', 'l' + s + '1', kn); m.cap(hp, kn, .095 * D, .07, haut, 'l' + s + '1', L='scale', m=.08, ro=.4, k=.04); m.cap(kn, ft, .068, .055, haut, 'l' + s + '2', L='scale', m=.08, ro=.4, k=.02)
        for k in (-1, 0, 1): m.cap((ft[0], .045, .03), (ft[0] + k * .085, .022, .21 - abs(k) * .02), .045, .02, flosse, 'l' + s + '2', L='leather', ro=.5, k=.03)
        # Muschelschulter
        for k in range(5): a = (k / 4 - .5) * 1.7; m.cap((g * .2 * D, .9, 0), (g * (.2 * D + .11), .86 + .03 * Co(a), S(a) * .13), .03, .026, kleid2 if k % 2 else lerpc(kleid2, '#ffffff', .35), 'body', L='plain', ro=.25, k=.01)
    # Kleidung: Gürtel aus Perlen, Schurz aus Blattbahnen
    for i in range(16): a = i / 16 * TAU; m.ball((S(a) * .205 * D, .5, Co(a) * .182 * D), .024, schmuck if i % 2 else '#fff4f8', 'body', m=.4 if i % 2 else 0, ro=.15, n=8)
    for i in range(11): a = (i / 11) * TAU; l = .2 + .05 * (i % 2); m.cap((S(a) * .19 * D, .49, Co(a) * .165 * D), (S(a) * .25 * D, .49 - l, Co(a) * .225 * D), .045, .02, kleid if i % 2 else lerpc(kleid, '#ffffff', .18), 'body', L='cloth', ro=.6, k=.015)
    if hemd == 'muschel': m.ell((0, .78, .1 * D), (.1, .09, .05), kleid2, 'body', L='plain', ro=.2, k=.008); [m.cap((0, .71, .15 * D), (S((k - 2) * .42) * .09, .71 + Co((k - 2) * .42) * .13, .135 * D), .012, .016, lerpc(kleid2, '#ffffff', .5), 'body', L='plain', ro=.2, k=.004) for k in range(5)]
    if hemd == 'tuch': m.cap((-.17 * D, .92, .03), (.16 * D, .56, .13 * D), .05, .055, kleid2, 'body', L='cloth', ro=.7, k=.01); m.cap((-.17 * D, .92, -.03), (.16 * D, .56, -.13 * D), .05, .055, kleid2, 'body', L='cloth', ro=.7, k=.01)
    # Kamm und Schwanzflosse
    m.bone('tail1', 'body', (0, .46, -.15)); m.bone('tail2', 'tail1', (0, .36, -.36)); m.cap((0, .48, -.1), (0, .36, -.36), .1, .055, haut, 'tail1', L='scale', m=.08, ro=.4, k=.05); m.cap((0, .36, -.36), (0, .34, -.5), .05, .03, haut, 'tail2', L='scale', k=.02); faecher(m, (0, .345, -.48), 2.1, 4.2, .26, 6, flosse, strahl, 'tail2')
    if kamm: faecher(m, (0, H + .16, -.06), .95, 2.9, .26 if kamm > 2 else .18, 6, flosse, strahl, 'head')
    if punkte:
        for i in range(14): a = i * 2.4; y = .46 + (i / 14) * .36; m.ball((S(a) * .212 * D, y, Co(a) * .178 * D), .016, punkte, 'body', m=-.9, n=7)
        for g in (1, -1):
            for k in range(4): m.ball((g * (.21 - .012 * k), H + .12 - k * .065, .07 + .03 * k), .015, punkte, 'head', m=-.9, n=7)
    if licht: m.horn([(0, H + .2, .1), (0, H + .42, .14), (0, H + .47, .3), (0, H + .36, .4)], .022, haut, 'head', .009, 8, 'scale'); m.ball((0, H + .32, .41), .07, licht, 'head', m=-.95, n=14)
    if extra: extra(m, H)
    m.build()

def koralle(m, c, d, l, r, col, b, tiefe=2, sd=0):
    e = tuple(x + y * l for x, y in zip(c, d)); m.cap(c, e, r, r * .72, col, b, L='plain', ro=.5, k=.008); m.ball(e, r * .95, lerpc(col, '#ffffff', .3), b, ro=.5, n=8)
    if tiefe:
        for k in (-1, 1): a = .62 * k; n = (d[0] * Co(a) - d[1] * S(a), d[0] * S(a) + d[1] * Co(a), d[2] + .22 * S(sd + k * 2)); koralle(m, e, n, l * .72, r * .74, col, b, tiefe - 1, sd + k)
def korallenkrone(m, H, col): [koralle(m, (x, H + .17, .03), (x * 2.2, 1, 0), .11, .03, col, 'head', 2, i) for i, x in enumerate((-.13, 0, .13))]
def stab(m, kopf, x=-.31, b='ar2'): m.cap((x, .03, .19), (x, 1.45, .17), .02, .016, '#e8d8b8', b, L='plain', k=0); kopf(m, x, 1.45, .17, b)
def perle(m, x, y, z, b): ringe(m, (x, y + .1, z), (0, 0, 1), .11, .018, '#ffd060', b, m=.85, ro=.2); m.ball((x, y + .1, z), .075, '#fff0fa', b, ro=.06, m=-.3, n=14)
def dreizack(m, x, y, z, b):
    m.cap((x - .13, y, z), (x + .13, y, z), .02, .02, '#9ad0e0', b, L='plain', m=.8, ro=.25, k=0)
    for k in (-1, 0, 1): m.horn([(x + k * .13, y, z), (x + k * .14, y + .16, z), (x + k * .1, y + .32 + (.06 if k == 0 else 0), z)], .022, '#c8f0f8', b, .003, 7, m=.8, ro=.2)

@mon
def korallina(): """Korallina, Sprecherin des Riffvolks."""; meerling('korallina', '#ff8a5a', '#fff0d0', '#ff4a7a', '#ffd0a0', '#1f9ab0', '#ffb8d0', ey='#1a8a6a', size=1.55, extra=lambda m, H: (korallenkrone(m, H, '#ff3a6a'), stab(m, perle)))
@mon
def finno(): """Finno, neugieriges Kind des Riffs."""; meerling('finno', '#3ac8b0', '#f4ffd8', '#ffb02a', '#fff0a0', '#e8503a', '#ffd870', ey='#7a4a1a', size=1.05, dick=1.05, hemd='tuch')
@mon
def muschla(): """Muschla, Gärtnerin: rund und freundlich."""; meerling('muschla', '#b07ae8', '#fff0f4', '#ff9ad0', '#ffe0f0', '#3aa86a', '#fff0d8', ey='#3a6ab0', size=1.4, dick=1.3, kamm=0, extra=lambda m, H: [m.ell((S(i * .8) * .17, H + .2, Co(i * .8) * .15 - .02), (.085, .05, .085), ('#ffe0c0', '#ffc8d8')[i % 2], 'head', L='plain', ro=.25, k=.01) for i in range(8)])
@mon
def lumo(): """Lumo, Laternenträger des Tiefenvolks."""; meerling('lumo', '#2a4a8a', '#7a9ad0', '#5a3ac0', '#8af0ff', '#4a2a7a', '#3ad0e0', ey='#ffc83a', size=1.4, licht='#8afff0', punkte='#5af0ff', hemd='tuch')
@mon
def abyssa(): """Abyssa, Älteste der Tiefe."""; meerling('abyssa', '#5a3a8a', '#b8a0e0', '#2a8ab8', '#a0ffe8', '#1a2a5a', '#c8a0ff', ey='#8affc8', size=1.6, licht='#ffb0f8', punkte='#ff9af0', extra=lambda m, H: stab(m, perle))
@mon
def nox(): """Nox, Wache der Tiefe: breit, mit Dreizack."""; meerling('nox', '#1f3a5a', '#5a88a0', '#c83a6a', '#ffb0c0', '#2a2a4a', '#8ad0d8', ey='#ff8a3a', size=1.65, dick=1.28, punkte='#ff7a9a', extra=lambda m, H: (stab(m, dreizack), [m.horn([(g * .07, H - .125, .225), (g * .075, H - .075, .25)], .016, '#ffffff', 'head', .003, 6) for g in (1, -1)]))

@mon
def undara():
    """Flutkönigin Undara: Oberkörper, Krone aus Korallen und Eis, Rock aus acht Fangarmen, Dreizack."""
    m = Mon('undara', 'float', .0195, .05, rough=.001); m.meta['size'] = 1.8; m.meta['uv'] = 2; m.meta['fly'] = .25
    hk, d, bl, pk = '#4ab8c8', '#1a5a9a', '#d0fff4', '#ff5aa8'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .9, 0)); m.bone('head', 'body', (0, 1.56, .01)); m.bone('jaw', 'head', (0, 1.6, .1))
    m.ell((0, .98, 0), (.27, .24, .24), d, 'body', L='scale', m=.15, ro=.3); m.cap((0, 1.02, 0), (0, 1.36, 0), .17, .19, hk, 'body', L='scale', m=.1, ro=.35, k=.05); m.cap((0, 1.4, 0), (0, 1.58, .01), .08, .066, hk, 'body', L='scale', k=.03); m.ell((0, 1.3, .09), (.16, .11, .1), '#ffd8ec', 'body', L='plain', ro=.2, k=.012)
    for k in range(7): a = (k - 3) * .3; m.cap((0, 1.2, .2), (S(a) * .17, 1.2 + Co(a) * .17, .19 - abs(a) * .05), .012, .018, '#ffffff', 'body', L='plain', ro=.2, k=.004)
    H = 1.78; m.ell((0, H, .01), (.19, .21, .18), hk, 'head', L='scale', m=.08, ro=.35); m.ell((0, H - .1, .06), (.13, .09, .11), hk, 'head', L='scale', k=.04); m.ell((0, H - .135, .1), (.07, .035, .05), hk, 'jaw', L='scale', k=.02); m.horn([(-.06, H - .1, .185), (0, H - .118, .2), (.06, H - .1, .185)], .014, '#c83a78', 'head', .01, 7); m.cap((0, H + .01, .18), (0, H - .035, .205), .014, .02, hk, 'head', L='scale', k=.02)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.eye((g * .078, H + .03, .145), .06, '#ffcf3a', 'head', (g * .25, 0, 1), slit=True); m.horn([(g * .02, H + .085, .19), (g * .08, H + .125, .175), (g * .155, H + .12, .12)], .015, '#123a6a', 'head', .004, 7); faecher(m, (g * .18, H, -.01), -.3, 1.1, .32, 6, pk, '#ffe0f0', 'head', 'xy', g, -.3)
        sh, el, ha = (g * .24, 1.38, 0), (g * .44, 1.16, .04), (g * .48, 1.0, .26); m.bone('a' + s + '1', 'body', sh); m.bone('a' + s + '2', 'a' + s + '1', el); m.cap(sh, el, .07, .055, hk, 'a' + s + '1', L='scale', k=.03); m.cap(el, ha, .055, .045, hk, 'a' + s + '2', L='scale', k=.02); m.ell(ha, (.06, .055, .06), hk, 'a' + s + '2', L='scale', k=.02); faecher(m, el, 2.2, 3.9, .3, 5, pk, '#ffe0f0', 'a' + s + '2')
        for k in range(6): a = (k / 5 - .5) * 2; m.cap((g * .2, 1.45, 0), (g * .37, 1.43 + .05 * Co(a), S(a) * .2), .036, .03, '#ffd060' if k % 2 else '#fff0c0', 'body', L='plain', m=.5, ro=.2, k=.008)
        for k in (-1, 0, 1): m.cap((ha[0] + k * .03, ha[1], ha[2] + .03), (ha[0] + k * .04, ha[1] - .02, ha[2] + .1), .018, .008, d, 'a' + s + '2', L='scale', k=.01)
    x = -.5; m.cap((x, .2, .28), (x, 2.0, .25), .026, .022, '#ffd060', 'ar2', L='plain', m=.85, ro=.2, k=0); dreizack(m, x, 2.0, .25, 'ar2'); m.ball((x, 1.92, .25), .06, pk, 'ar2', m=-.6, n=10)
    for i, q in enumerate((-.15, -.08, 0, .08, .15)): koralle(m, (q, H + .16, .05), (q * 2.4, 1, 0), .15 if i % 2 == 0 else .1, .028, pk if i % 2 else '#ffd060', 'head', 2, i)
    for i in range(8): a = (i / 7 - .5) * 2.6 + PI; sx, sz = S(a) * .15, Co(a) * .14; m.horn([(sx, H + .08, sz), (sx * 1.7, H - .15, sz * 1.8), (sx * 1.6, H - .42, sz * 2), (sx * 2.3, H - .7 - .05 * (i % 3), sz * 2.1)], .055, d if i % 2 else lerpc(d, '#5ae0e8', .4), 'head', .012, 9, 'hair')
    for i in range(18): a = i / 18 * TAU; m.ball((S(a) * .245, 1.13, Co(a) * .215), .027, '#fff4fa' if i % 2 else '#ffd060', 'body', ro=.12, n=8)
    for i in range(8):
        a = i / 8 * TAU + .2; n = 't%d' % i; sx, sz = S(a), Co(a); m.bone(n, 'body', (sx * .17, .88, sz * .16)); w = .28 * (1 if i % 2 else -1)
        P = [(sx * .15, .92, sz * .14), (sx * .36, .62, sz * .34), (sx * .5 + Co(a) * w * .3, .3, sz * .48 - S(a) * w * .3), (sx * .72 + Co(a) * w, .12, sz * .7 - S(a) * w), (sx * .92 + Co(a) * w * 1.2, .24, sz * .9 - S(a) * w * 1.2), (sx * .86 + Co(a) * w * .6, .36, sz * .84 - S(a) * w * .6)]
        m.horn(P, .115, d if i % 2 else '#2a78b0', n, .02, 11, 'scale', ro=.3)
        for k in range(1, 7): t = k / 7 * 4; j = int(t); u = t - j; q = tuple(p0 + (p1 - p0) * u for p0, p1 in zip(P[j], P[j + 1])); m.ball((q[0] * 1.02, q[1] - .07 * (1 - t / 6), q[2] * 1.02), .034 * (1 - t / 7), '#ffc0e0', n, ro=.3, n=7)
    for i in range(14): a = i / 14 * TAU; m.cap((S(a) * .22, .98, Co(a) * .2), (S(a) * .4, .6, Co(a) * .37), .06, .03, bl if i % 2 else pk, 'body', L='cloth', ro=.4, k=.02)
    m.build()

def fisch(id, rk, bk, fl, st, l=.5, h=.3, b=.2, ey='#ffb02a', zahn=True, size=1.0, extra=None, streifen=None):
    m = Mon(id, 'fish', .017, .05, rough=.001); m.meta['size'] = size; m.meta['uv'] = 2
    y = .5; m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, y, 0)); m.bone('jaw', 'body', (0, y - .06, l * .45)); m.bone('tail1', 'body', (0, y, -l * .6)); m.bone('tail2', 'tail1', (0, y, -l * 1.15))
    m.ell((0, y, 0), (b, h, l * .85), rk, 'body', L='scale', m=.15, ro=.28); m.ell((0, y - h * .28, .04), (b * .88, h * .72, l * .74), bk, 'body', L='scale', m=.1, ro=.3, k=.05); m.cap((0, y, -l * .55), (0, y, -l * 1.15), h * .48, h * .2, rk, 'tail1', L='scale', m=.15, ro=.28, k=.06)
    if streifen:
        for k in range(3): m.ell((0, y + .02, .16 - k * .2), (b * 1.03 * (1 - k * .05), h * (1.02 - .05 * k), .035), streifen, 'body', L='scale', m=.15, ro=.28, k=.01)
    m.ell((0, y - h * .36, l * .62), (b * .78, h * .22, l * .3), bk, 'jaw', L='scale', k=.02); m.ell((0, y - h * .1, l * .86), (b * .66, h * .1, l * .16), '#5a1a2a', 'body', cut=True, k=-.005)
    faecher(m, (0, y + h * .7, .1), 1.0, 2.9, h * .95, 6, fl, st, 'body'); faecher(m, (0, y, -l * 1.1), 2.15, 4.15, h * 1.35, 7, fl, st, 'tail2'); faecher(m, (0, y - h * .7, -l * .2), 3.5, 4.6, h * .6, 4, fl, st, 'body')
    for g, s in ((1, 'l'), (-1, 'r')):
        m.bone('f' + s, 'body', (g * b * .85, y - h * .2, l * .2)); faecher(m, (g * b * .85, y - h * .2, l * .2), -.75, .35, h * .95, 5, fl, st, 'f' + s, 'xy', g, -.55)
        m.ell((g * b * .7, y + h * .3, l * .5), (.085, .09, .08), rk, 'body', L='scale', k=.03); m.eye((g * b * .82, y + h * .32, l * .55), .078, ey, 'body', (g * .7, .05, .7)); m.horn([(g * b * .3, y + h * .5, l * .78), (g * b * .8, y + h * .74, l * .64), (g * b * 1.05, y + h * .7, l * .42)], .03, lerpc(rk, '#101020', .4), 'body', .012, 7)
        if zahn:
            for k in range(3): m.horn([(g * (.025 + k * .05), y - h * .24, l * (.9 - k * .05)), (g * (.03 + k * .05), y - h * .02, l * (.93 - k * .05))], .02, '#fffaf0', 'jaw', .003, 6)
    if extra: extra(m, y)
    m.build()
@mon
def zahn(): """Schnappzahn: frecher Raubfisch."""; fisch('zahn', '#e84a5a', '#ffe0b0', '#ffb02a', '#fff0a0', .5, .3, .2, streifen='#a82a4a')
@mon
def finster(): """Finsterling: Anglerfisch der Tiefe."""; fisch('finster', '#3a3a78', '#7a6ab0', '#2ac0c8', '#a0fff0', .5, .36, .27, '#c8ff5a', extra=lambda m, y: (m.horn([(0, y + .3, .2), (0, y + .62, .34), (0, y + .6, .62), (0, y + .46, .72)], .028, '#3a3a78', 'body', .01, 8, 'scale'), m.ball((0, y + .42, .74), .08, '#aaffe8', 'body', m=-.95, n=14), [m.ball((g * .25, y + .1 - k * .09, .1 - k * .16), .022, '#5af0ff', 'body', m=-.9, n=7) for g in (1, -1) for k in range(4)]))
@mon
def kugel():
    """Kugelfisch: rund, voller Stacheln."""
    def ex(m, y):
        for i in range(44):
            fy = 1 - 2 * (i + .5) / 44; q = (1 - fy * fy) ** .5; a = i * 2.39996; d = (S(a) * q, fy, Co(a) * q)
            if d[2] > .62: continue
            c = (d[0] * .33, y + d[1] * .34, d[2] * .36); m.horn([c, tuple(p + e * .14 for p, e in zip(c, d))], .035, '#fff0c0', 'body', .003, 6)
    fisch('kugel', '#f4b02a', '#fff6e0', '#ff7a3a', '#ffe0a0', .42, .35, .34, '#3a8ad0', False, extra=ex)
@mon
def manta():
    """Rochen Ria: Reittier, breite Schwingen, langer Schwanz."""
    m = Mon('manta', 'fish', .03, .1, rough=.001); m.meta['size'] = 2; m.meta['uv'] = 2; rk, bk = '#2a5ab8', '#e8f6ff'; y = .5
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, y, 0)); m.bone('jaw', 'body', (0, y, .8)); m.bone('tail1', 'body', (0, y, -.9)); m.bone('tail2', 'tail1', (0, y, -1.7))
    m.ell((0, y, 0), (.72, .24, 1.1), rk, 'body', L='leather', ro=.3); m.ell((0, y - .09, .05), (.62, .17, .98), bk, 'body', L='leather', ro=.35, k=.04)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.bone('f' + s, 'body', (g * .5, y, 0)); m.bone('f' + s + '2', 'f' + s, (g * 1.25, y, 0))
        for k in range(5): z = .55 - k * .3; m.cap((g * .45, y, z), (g * 1.3, y + .02, z * .62 - .12), .15, .095, rk, 'f' + s, L='leather', ro=.3, k=.12); m.cap((g * 1.25, y + .02, z * .62 - .12), (g * 2.15, y + .05, -.5 + z * .12), .095, .03, rk, 'f' + s + '2', L='leather', ro=.3, k=.12)
        m.horn([(g * .3, y, .95), (g * .36, y, 1.3), (g * .24, y - .03, 1.5)], .1, rk, 'body', .03, 9, 'leather'); m.eye((g * .56, y + .1, .82), .1, '#ffc83a', 'body', (g * .7, .2, .7))
        for k in range(7): m.ell((g * (.3 + .18 * k), y + .2 - .018 * k, .15 - .11 * k), (.06, .02, .06), '#8ae0ff', 'body' if k < 2 else 'f' + s if k < 5 else 'f' + s + '2', L='plain', m=-.3, ro=.2, k=.005)
    m.cap((0, y, -.9), (0, y, -1.7), .12, .05, rk, 'tail1', L='leather', k=.05); m.horn([(0, y, -1.7), (0, y + .05, -2.3), (0, y, -2.9)], .05, rk, 'tail2', .01, 8, 'leather'); faecher(m, (0, y + .18, -.55), 1.1, 2.7, .34, 5, '#5a9ae8', '#c8f0ff', 'body')
    m.ell((0, y + .2, .05), (.34, .07, .42), '#e8503a', 'body', L='cloth', ro=.7, k=.015); [m.ball((S(i / 16 * TAU) * .35, y + .235, .05 + Co(i / 16 * TAU) * .43), .028, '#ffd060', 'body', m=.7, ro=.25, n=8) for i in range(16)]
    m.build()
@mon
def qualle():
    """Blitzqualle: Glocke mit Leuchtpunkten und Fangarmen."""
    m = Mon('qualle', 'float', .018, .04, rough=.001); m.meta['size'] = 1.1; m.meta['uv'] = 2; m.meta['fly'] = .5; p, h = '#c87aff', '#ffe0ff'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .7, 0)); m.bone('head', 'body', (0, .8, 0)); m.ell((0, .82, 0), (.4, .32, .4), p, 'body', L='plain', ro=.12, m=-.2); m.ell((0, .62, 0), (.34, .16, .34), '#5a2a9a', 'body', cut=True, k=-.02)
    for i in range(12): a = i / 12 * TAU; m.ell((S(a) * .36, .68, Co(a) * .36), (.085, .06, .085), h if i % 2 else p, 'body', L='plain', ro=.15, m=-.2, k=.02); m.ball((S(a) * .31, .99 - .05 * (i % 2), Co(a) * .31), .028, '#fff8a0', 'body', m=-.95, n=8)
    for g in (1, -1): m.eye((g * .14, .84, .36), .07, '#3a2a8a', 'body', (g * .2, 0, 1)); m.ell((g * .24, .77, .33), (.035, .022, .02), '#ff8ac0', 'body', L='plain', k=.005)
    m.horn([(-.04, .75, .395), (0, .735, .4), (.04, .75, .395)], .01, '#3a1a5a', 'body', .01, 6)
    for i in range(8):
        a = i / 8 * TAU; n = 't%d' % i; x, z = S(a) * .24, Co(a) * .24; m.bone(n, 'body', (x, .66, z)); w = .07 * (1 if i % 2 else -1); m.horn([(x, .68, z), (x * 1.1 + w, .44, z * 1.1), (x * .95 - w, .2, z * .95 + w), (x * 1.15, -.08 - .08 * (i % 3), z * 1.15)], .035, h if i % 2 else p, n, .007, 8, ro=.2, m=-.25)
    m.build()

if __name__ == '__main__':
    for n in (sys.argv[1:] or list(REG)): REG[n]()
