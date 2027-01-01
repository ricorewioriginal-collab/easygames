#!/usr/bin/env python3
"""AERU – Uhrlinge und Maschinen (Reich 6): Aufziehbürger der Uhrwerkstadt, Glockenwart Pendulin, Wecklinge, Kesselchen, Stempler, Ritzelkäfer.
   Aufruf: python3 tools/aeru/uhrwerk.py [namen …]  →  aeru/assets/mon/<id>.bin"""
import sys
from drachen import Mon, S, Co, PI, TAU, lerpc, ringe
REG = {}
def mon(f): REG[f.__name__] = f; return f
GOLD, KUPFER, EISEN, PORZ = '#f0b848', '#d8804a', '#6a7488', '#fff2e4'

def zahnrad(m, c, r, d, col, b, n=10, achse='z', mt=.85):
    """Zahnrad in der Ebene quer zur Achse"""
    def p(a, q, h=0): return {'z': (c[0] + S(a) * q, c[1] + Co(a) * q, c[2] + h), 'y': (c[0] + S(a) * q, c[1] + h, c[2] + Co(a) * q), 'x': (c[0] + h, c[1] + S(a) * q, c[2] + Co(a) * q)}[achse]
    ringe(m, c, {'z': (0, 0, 1), 'y': (0, 1, 0), 'x': (1, 0, 0)}[achse], r * .82, d, col, b, m=mt, ro=.25)
    for i in range(n): a = i / n * TAU; m.cap(p(a, r * .8), p(a, r * 1.08), d * 1.15, d * .8, col, b, L='plain', m=mt, ro=.25, k=0)
    for i in range(4): a = i / 4 * TAU + .3; m.cap(p(a, r * .1), p(a, r * .8), d * .55, d * .55, col, b, L='plain', m=mt, ro=.25, k=0)
    m.ball(c, d * 1.7, lerpc(col, '#ffffff', .25), b, m=mt, ro=.2, n=10)

def ziffer(m, c, r, b, stunde=7.0, licht=False):
    """Zifferblatt nach vorn (+z)"""
    x, y, z = c; m.ball((x, y, z - r * .1), (r, r, r * .3), '#fffbe8', b, m=-.55 if licht else 0, ro=.25, n=24); ringe(m, (x, y, z + r * .04), (0, 0, 1), r * 1.02, r * .1, GOLD, b, m=.9, ro=.2)
    for i in range(12): a = i / 12 * TAU; m.ball((x + S(a) * r * .8, y + Co(a) * r * .8, z + r * .14), r * (.075 if i % 3 == 0 else .045), '#3a2a50', b, n=6)
    for a, l, w in ((stunde / 12 * TAU, .45, .055), (stunde % 1 * TAU, .7, .038)): m.cap((x, y, z + r * .23), (x + S(a) * r * l, y + Co(a) * r * l, z + r * .2), r * w, r * w * .6, '#c83a4a', b, L='plain', k=0)
    m.ball((x, y, z + r * .24), r * .09, GOLD, b, m=.9, ro=.2, n=8)

def schluessel(m, c, s, b, col=GOLD):
    """Aufziehschlüssel im Rücken"""
    x, y, z = c; m.cap(c, (x, y, z - .17 * s), .03 * s, .03 * s, col, b, L='plain', m=.9, ro=.2, k=0)
    for g in (1, -1): ringe(m, (x + g * .1 * s, y, z - .2 * s), (0, 0, 1), .085 * s, .026 * s, col, b, m=.9, ro=.2)

def zylinder(m, H, col, band, h=.26, r=.17, x=0, schief=.06):
    m.ball((x, H + .175, -.01), (r * 1.62, .024, r * 1.55), col, 'head', L='cloth', ro=.5, n=20); m.horn([(x, H + .17, -.01), (x + schief * .4, H + .17 + h * .5, -.012), (x + schief, H + .17 + h, -.02)], r * .9, col, 'head', r * 1.08, 20, 'cloth', ro=.5); m.ball((x + schief, H + .17 + h, -.02), (r * 1.09, .02, r * 1.09), lerpc(col, '#ffffff', .12), 'head', L='cloth', ro=.5, n=20); ringe(m, (x + .01, H + .215, -.01), (schief * .5, 1, 0), r * .94, .024, band, 'head')
def haube(m, H, col, rand):
    m.ell((0, H + .1, -.05), (.235, .17, .2), col, 'head', L='cloth', ro=.6, k=.01)
    for i in range(13): a = (i / 12 - .5) * 4.0; m.ball((S(a) * .225, H + .07 + .05 * Co(a), Co(a) * .2 - .03), .042, rand, 'head', n=8)
def brille(m, H, col=GOLD):
    for g in (1, -1): ringe(m, (g * .088, H + .035, .195), (g * .2, 0, 1), .078, .014, col, 'head', m=.9, ro=.2)
    m.cap((-.02, H + .04, .212), (.02, H + .04, .212), .01, .01, col, 'head', L='plain', m=.9, k=0)

def uhrling(id, metall, kleid, kleid2, size=1.4, dick=1.0, lang=1.0, hut=None, ey='#2a6ab0', stunde=7.1, rock=False, bart=None, haar=None, extra=None):
    m = Mon(id, 'biped', .0155, .05, rough=.0008); m.meta['size'] = size; m.meta['uv'] = 2; D = dick; Y = .12 * (lang - 1) * 4
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .48, 0)); m.bone('head', 'body', (0, .98 + Y, .01)); m.bone('jaw', 'head', (0, 1.02 + Y, .12)); dm = lerpc(metall, '#2a1a30', .35)
    # Bauch wie eine Taschenuhr, Kragen, Nieten
    m.ell((0, .66 + Y * .5, 0), (.235 * D, .27 + Y * .5, .2 * D), metall, 'body', L='plain', m=.75, ro=.28); m.cap((0, .86 + Y, 0), (0, .99 + Y, .01), .085, .07, dm, 'body', L='plain', m=.8, ro=.3, k=.01)
    ziffer(m, (0, .68 + Y * .5, .215 * D), .135 * min(D, 1.15), 'body', stunde); schluessel(m, (0, .74 + Y * .6, -.17 * D), 1.15, 'body')
    for i in range(14): a = i / 14 * TAU; m.ball((S(a) * .205 * D, .87 + Y, Co(a) * .17 * D), .018, GOLD, 'body', m=.9, ro=.2, n=7)
    # Weste
    for g in (1, -1): m.ell((g * .14 * D, .69 + Y * .5, .035), (.125 * D, .245 + Y * .5, .185 * D), kleid, 'body', L='cloth', ro=.65, k=.008); m.cap((g * .05, .92 + Y, .15 * D), (g * .16 * D, .8 + Y, .16 * D), .028, .03, kleid2, 'body', L='cloth', ro=.6, k=.005)
    if rock:
        for i in range(16): a = i / 16 * TAU; m.cap((S(a) * .19 * D, .55, Co(a) * .17 * D), (S(a) * .315 * D, .24, Co(a) * .29 * D), .062, .05, kleid if i % 2 else kleid2, 'body', L='cloth', ro=.65, k=.02)
    else: ringe(m, (0, .48, 0), (0, 1, 0), .19 * D, .035, kleid2, 'body')
    # Kopf: Porzellan mit roten Wangen, Scharnierkiefer
    H = 1.2 + Y; m.ell((0, H, 0), (.215, .215, .2), PORZ, 'head', L='plain', ro=.18); m.ell((0, H - .13, .07), (.12, .06, .115), PORZ, 'jaw', L='plain', ro=.18, k=.01); m.horn([(-.075, H - .085, .188), (0, H - .112, .208), (.075, H - .085, .188)], .012, '#8a3a4a', 'head', .01, 7); m.ball((0, H - .01, .21), .036, KUPFER, 'head', m=.8, ro=.25, n=10)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.eye((g * .088, H + .035, .155), .066, ey, 'head', (g * .2, 0, 1)); m.ball((g * .145, H - .06, .145), (.042, .03, .02), '#ff9a90', 'head', ro=.3, n=10); m.cap((g * .04, H + .12, .185), (g * .14, H + .125, .158), .014, .01, haar or dm, 'head', L='plain', k=0); m.ball((g * .215, H, 0), (.03, .05, .05), metall, 'head', m=.85, ro=.25, n=10)
        sh, el, ha = (g * .235 * D, .84 + Y, 0), (g * (.235 * D + .1), .65 + Y * .6, .03), (g * (.235 * D + .07), .5 + Y * .4, .17); m.bone('a' + s + '1', 'body', sh); m.bone('a' + s + '2', 'a' + s + '1', el)
        m.ball(sh, .075, metall, 'body', m=.85, ro=.25, n=12); m.cap(sh, el, .058, .052, kleid2, 'a' + s + '1', L='cloth', ro=.65, k=.01); m.ball(el, .056, dm, 'a' + s + '2', m=.85, ro=.25, n=10); m.cap(el, ha, .045, .05, metall, 'a' + s + '2', L='plain', m=.75, ro=.28, k=.005); m.ell(ha, (.06, .055, .06), PORZ, 'a' + s + '2', L='plain', ro=.2, k=.004)
        for k in (-1, 0, 1): m.cap((ha[0] + k * .026, ha[1] - .01, ha[2] + .03), (ha[0] + k * .034, ha[1] - .03, ha[2] + .085), .02, .017, PORZ, 'a' + s + '2', L='plain', ro=.2, k=.004)
        hp, kn, ft = (g * .105 * D, .42, 0), (g * .115 * D, .23, .02), (g * .115 * D, .07, .01); m.bone('l' + s + '1', 'body', hp); m.bone('l' + s + '2', 'l' + s + '1', kn); m.cap(hp, kn, .068, .056, kleid2, 'l' + s + '1', L='cloth', ro=.65, k=.01); m.ball(kn, .056, dm, 'l' + s + '2', m=.85, ro=.25, n=10); m.cap(kn, ft, .042, .046, metall, 'l' + s + '2', L='plain', m=.75, ro=.28, k=.005); m.ell((ft[0], .06, .065), (.085, .065, .135), '#4a2a3a', 'l' + s + '2', L='leather', ro=.3, k=.01); m.ell((ft[0], .018, .065), (.09, .022, .142), '#2a1a28', 'l' + s + '2', L='leather', ro=.6, k=.004)
    if haar:
        for i in range(9): a = (i / 8 - .5) * 3.6 + PI; m.ball((S(a) * .185, H + .03 - .05 * (i % 2), Co(a) * .16), .078, haar, 'head', L='hair', ro=.5, n=10)
    if bart:
        for g in (1, -1): m.horn([(g * .01, H - .055, .2), (g * .09, H - .085, .205), (g * .17, H - .035, .165)], .034, bart, 'head', .008, 8, 'hair')
    if hut: hut(m, H)
    if extra: extra(m, H)
    m.build()

@mon
def minka(): """Minka, Blumenfrau der Uhrlinge."""; uhrling('minka', '#e8a890', '#3a8a8a', '#ffe0b8', 1.35, 1.0, hut=lambda m, H: (haube(m, H, '#3a8a8a', '#fff0d8'), m.ball((.17, H + .16, .1), .05, '#ff6a7a', 'head', n=8)), rock=True, haar='#a84a2a', ey='#2a8a5a', stunde=6.25)
@mon
def bolz(): """Bolz, Maschinist: breit und gutmütig."""; uhrling('bolz', KUPFER, '#34506a', '#c8a070', 1.5, 1.28, hut=lambda m, H: (m.ell((0, H + .13, -.02), (.22, .1, .21), '#34506a', 'head', L='cloth', ro=.6, k=.01), m.cap((-.11, H + .1, .2), (.11, H + .1, .2), .025, .025, '#22344a', 'head', L='leather', k=.01), [ringe(m, (g * .075, H + .165, .17), (0, .3, 1), .062, .018, GOLD, 'head', m=.9, ro=.2) for g in (1, -1)]), bart='#6a4a34', ey='#8a5a2a', stunde=8.5)
@mon
def feder(): """Feder, Archivar: lang und dünn, mit Zylinder."""; uhrling('feder', '#b8c4d8', '#5a3a78', '#e8d8f8', 1.75, .84, 1.5, hut=lambda m, H: (zylinder(m, H, '#3a2a58', GOLD), brille(m, H)), bart='#e8e0f0', ey='#6a4ab0', stunde=11.75)
@mon
def tick(): """Tick, Zeitungskind."""; uhrling('tick', GOLD, '#c84a3a', '#3a5a8a', 1.05, 1.02, hut=lambda m, H: (m.ell((0, H + .15, -.03), (.25, .09, .23), '#3a5a8a', 'head', L='cloth', ro=.7, k=.01), m.ell((0, H + .11, .19), (.13, .022, .08), '#2a4468', 'head', L='cloth', k=.01), m.ball((0, H + .24, -.03), .03, GOLD, 'head', m=.9, n=8)), haar='#e0a040', ey='#3a8ab0', stunde=4.1)
@mon
def quarz(): """Frau Quarz, Laternenmeisterin."""; uhrling('quarz', '#8ac0c8', '#8a2a4a', '#ffd8a0', 1.5, 1.1, 1.15, hut=lambda m, H: (zylinder(m, H, '#8a2a4a', '#ffe0a0', .13, .15), brille(m, H)), rock=True, haar='#e8e4f0', ey='#8a5aa8', stunde=9.9, extra=lambda m, H: (m.cap((-.33, .03, .2), (-.33, 1.75, .18), .018, .015, '#5a3a2a', 'ar2', k=0), m.ball((-.33, 1.83, .18), .085, '#ffe070', 'ar2', m=-.95, n=12), zahnrad(m, (-.33, 1.72, .18), .09, .016, GOLD, 'ar2', 8, 'y')))

@mon
def pendulin():
    """Glockenwart Pendulin: großer, müder Wächter mit Glockenmantel, Zifferblatt-Gesicht, Pendelstab."""
    m = Mon('pendulin', 'float', .021, .05, rough=.001); m.meta['size'] = 2.1; m.meta['uv'] = 2; m.meta['fly'] = .15; bz, nb, el = '#c89038', '#2a2858', '#fff0c8'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .9, 0)); m.bone('head', 'body', (0, 1.62, .02)); m.bone('jaw', 'head', (0, 1.66, .1))
    # Glocke als Mantelrock
    for i, (y, r) in enumerate(((.3, .6), (.42, .54), (.58, .46), (.78, .4), (1.0, .35))): m.ell((0, y, 0), (r, .17, r), bz if i else lerpc(bz, '#ffffff', .15), 'body', L='plain', m=.85, ro=.25, k=.07)
    m.ell((0, .14, 0), (.52, .17, .52), '#3a2410', 'body', cut=True, k=-.01); ringe(m, (0, .24, 0), (0, 1, 0), .61, .045, GOLD, 'body', m=.9, ro=.18); ringe(m, (0, .66, 0), (0, 1, 0), .45, .022, GOLD, 'body', m=.9, ro=.18)
    for i in range(12): a = i / 12 * TAU; m.ball((S(a) * .535, .44, Co(a) * .535), .034, '#7ae8ff' if i % 3 == 0 else GOLD, 'body', m=-.8 if i % 3 == 0 else .9, ro=.2, n=8)
    m.bone('tail1', 'body', (0, .45, 0)); m.cap((0, .5, 0), (0, .06, 0), .03, .03, EISEN, 'tail1', m=.8, k=0); m.ball((0, .03, 0), .13, GOLD, 'tail1', m=.9, ro=.2, n=14)
    # Mantelkragen und Brust
    m.ell((0, 1.24, 0), (.31, .25, .24), nb, 'body', L='cloth', ro=.6, k=.05); zahnrad(m, (0, 1.2, .23), .13, .02, GOLD, 'body', 10); m.ball((0, 1.2, .25), .055, '#8af0ff', 'body', m=-.9, n=12)
    for i in range(11): a = (i / 10 - .5) * 4.6 + PI; m.horn([(S(a) * .2, 1.42, Co(a) * .17), (S(a) * .33, 1.66, Co(a) * .28), (S(a) * .36, 1.86, Co(a) * .34)], .085, nb if i % 2 else lerpc(nb, '#6a6ac8', .4), 'body', .02, 8, 'cloth', ro=.6)
    H = 1.86; m.ell((0, H, 0), (.27, .28, .17), bz, 'head', L='plain', m=.8, ro=.25); m.cap((0, 1.5, 0), (0, 1.66, 0), .08, .08, EISEN, 'head', m=.8, k=.01)
    m.ball((0, H, .1), (.235, .245, .09), el, 'head', m=-.25, ro=.25, n=26); ringe(m, (0, H, .14), (0, 0, 1), .245, .032, GOLD, 'head', m=.9, ro=.18)
    for i in range(12): a = i / 12 * TAU; m.ball((S(a) * .2, H + Co(a) * .205, .165), .016 if i % 3 else .024, nb, 'head', n=6)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.eye((g * .082, H + .035, .15), .062, '#5a8ae8', 'head', (g * .12, -.05, 1)); m.cap((g * .03, H + .13, .2), (g * .15, H + .1, .185), .019, .012, '#e8e4f4', 'head', L='hair', k=0); m.horn([(g * .012, H - .055, .2), (g * .1, H - .1, .215), (g * .2, H - .07, .2), (g * .27, H + .0, .18)], .038, '#f0ecf8', 'head', .008, 9, 'hair')
        sh, e2, ha = (g * .3, 1.36, 0), (g * .52, 1.14, .05), (g * .54, .98, .3); m.bone('a' + s + '1', 'body', sh); m.bone('a' + s + '2', 'a' + s + '1', e2); m.ball(sh, .11, bz, 'body', m=.85, ro=.22, n=12); m.cap(sh, e2, .09, .1, nb, 'a' + s + '1', L='cloth', ro=.6, k=.02); m.cap(e2, ha, .1, .15, nb, 'a' + s + '2', L='cloth', ro=.6, k=.02); ringe(m, ha, (0, -.5, 1), .135, .024, GOLD, 'a' + s + '2', m=.9, ro=.2); m.ell((ha[0], ha[1] - .02, ha[2] + .07), (.085, .08, .09), '#fff4e8', 'a' + s + '2', L='cloth', ro=.5, k=.01)
        for k in (-1, 0, 1): m.cap((ha[0] + k * .04, ha[1] - .03, ha[2] + .13), (ha[0] + k * .05, ha[1] - .07, ha[2] + .2), .029, .022, '#fff4e8', 'a' + s + '2', L='cloth', k=.006)
    # Hut: kleiner Glockenturm
    m.cap((0, H + .25, -.02), (0, H + .26, -.02), .25, .25, nb, 'head', L='cloth', ro=.5, k=0); m.cap((0, H + .28, -.02), (0, H + .5, -.03), .15, .13, nb, 'head', L='cloth', ro=.5, k=.01); ringe(m, (0, H + .32, -.02), (0, 1, 0), .155, .024, GOLD, 'head', m=.9); m.horn([(0, H + .56, -.03), (.02, H + .76, -.04), (.07, H + .86, -.06)], .15, bz, 'head', .004, 10, m=.85, ro=.22); m.ball((.07, H + .87, -.06), .035, '#8af0ff', 'head', m=-.9, n=8)
    # Stab mit großem Pendel
    x = -.56; m.cap((x, .1, .38), (x, 2.35, .34), .03, .026, '#6a4024', 'ar2', L='leather', ro=.6, k=0); zahnrad(m, (x, 2.4, .34), .2, .03, GOLD, 'ar2', 12); m.cap((x, 2.36, .41), (x - .1, 1.9, .41), .014, .014, GOLD, 'ar2', m=.9, k=0); m.ball((x - .11, 1.84, .41), (.1, .1, .04), '#ffd870', 'ar2', m=.85, ro=.15, n=16)
    m.build()

@mon
def weckling():
    """Weckling: hüpfender Wecker mit Glocken und bösen Brauen."""
    m = Mon('weckling', 'biped', .015, .05, rough=.0008); m.meta['size'] = 1.1; m.meta['uv'] = 2; rk = '#e04848'; y = .62
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .4, 0)); m.bone('head', 'body', (0, .95, 0)); m.ell((0, y, 0), (.36, .36, .2), rk, 'body', L='plain', m=.35, ro=.25); m.ball((0, y, .13), (.29, .29, .1), '#fffbe8', 'body', m=-.2, ro=.25, n=24); ringe(m, (0, y, .17), (0, 0, 1), .3, .036, GOLD, 'body', m=.9, ro=.2)
    for i in range(12): a = i / 12 * TAU; m.ball((S(a) * .245, y + Co(a) * .245, .215), .02 if i % 3 == 0 else .012, '#3a2040', 'body', n=6)
    m.horn([(-.13, y - .13, .23), (-.06, y - .1, .24), (0, y - .14, .24), (.06, y - .1, .24), (.13, y - .13, .23)], .018, '#3a2040', 'body', .016, 7); schluessel(m, (0, y, -.18), 1.1, 'body')
    for g, s in ((1, 'l'), (-1, 'r')):
        m.eye((g * .1, y + .06, .185), .072, '#e07a1a', 'body', (g * .15, 0, 1)); m.cap((g * .03, y + .12, .27), (g * .19, y + .19, .24), .024, .016, '#3a2040', 'body', L='plain', k=0); m.ell((g * .2, y + .42, 0), (.15, .11, .13), GOLD, 'head', rot=(0, 0, -g * .5), L='plain', m=.9, ro=.18); m.ell((g * .18, y + .34, 0), (.16, .07, .14), rk, 'head', cut=True, k=-.005); m.cap((g * .17, y + .3, 0), (g * .2, y + .45, 0), .02, .02, EISEN, 'head', m=.8, k=0)
        m.bone('a' + s + '1', 'body', (g * .34, y, 0)); m.bone('a' + s + '2', 'a' + s + '1', (g * .47, y - .1, .05)); m.cap((g * .34, y, 0), (g * .47, y - .1, .05), .03, .03, EISEN, 'a' + s + '1', m=.8, ro=.3, k=0); m.cap((g * .47, y - .1, .05), (g * .46, y - .12, .2), .03, .03, EISEN, 'a' + s + '2', m=.8, ro=.3, k=0); m.ball((g * .46, y - .12, .23), .068, '#fff4e8', 'a' + s + '2', n=10)
        m.bone('l' + s + '1', 'body', (g * .15, .3, 0)); m.bone('l' + s + '2', 'l' + s + '1', (g * .18, .17, .02)); m.cap((g * .15, .32, 0), (g * .18, .17, .02), .035, .035, EISEN, 'l' + s + '1', m=.8, k=0); m.cap((g * .18, .17, .02), (g * .19, .06, .02), .035, .035, EISEN, 'l' + s + '2', m=.8, k=0); m.ell((g * .19, .05, .06), (.09, .055, .13), GOLD, 'l' + s + '2', m=.85, ro=.25, k=.005)
    m.cap((0, y + .36, 0), (0, y + .5, 0), .022, .022, EISEN, 'head', m=.8, k=0); m.ball((0, y + .52, 0), .05, GOLD, 'head', m=.9, n=10); m.build()
@mon
def kesselchen():
    """Kesselchen: fliegender Teekessel mit Propeller."""
    m = Mon('kesselchen', 'float', .015, .05, rough=.0008); m.meta['size'] = 1.0; m.meta['uv'] = 2; m.meta['fly'] = .8; y = .5; c = '#4ab0a8'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, y, 0)); m.bone('head', 'body', (0, y + .3, 0)); m.ell((0, y, 0), (.34, .29, .32), c, 'body', L='plain', m=.45, ro=.22); ringe(m, (0, y + .02, 0), (0, 1, 0), .335, .026, GOLD, 'body', m=.9, ro=.2); m.ell((0, y - .24, 0), (.22, .07, .21), KUPFER, 'body', m=.85, ro=.25, k=.02)
    m.horn([(.0, y - .02, .26), (.0, y + .04, .46), (.0, y + .24, .56)], .095, c, 'body', .055, 10, m=.45, ro=.22); m.ball((0, y + .25, .565), .05, '#2a2030', 'body', n=10); m.ell((0, y + .27, 0), (.18, .06, .17), GOLD, 'head', m=.9, ro=.2, k=.01); m.cap((0, y + .3, 0), (0, y + .46, 0), .024, .024, EISEN, 'head', m=.8, k=0); m.bone('tail1', 'head', (0, y + .46, 0))
    for i in range(3): a = i / 3 * TAU; m.cap((0, y + .47, 0), (S(a) * .34, y + .48, Co(a) * .34), .02, .065, GOLD, 'tail1', m=.85, ro=.25, k=0)
    for g, s in ((1, 'l'), (-1, 'r')): m.eye((g * .14, y + .1, .245), .078, '#ffb02a', 'body', (g * .35, 0, 1)); m.cap((g * .07, y + .18, .3), (g * .22, y + .21, .24), .02, .014, '#1a4a4a', 'body', k=0); m.horn([(g * .3, y + .14, -.04), (g * .47, y + .1, -.05), (g * .48, y - .1, -.05), (g * .32, y - .14, -.04)], .032, KUPFER, 'body', .03, 9, m=.85, ro=.25)
    m.horn([(-.1, y - .09, .3), (0, y - .05, .325), (.1, y - .09, .3)], .014, '#1a3a3a', 'body', .012, 6); m.build()
@mon
def stempler():
    """Stempler: schwerer Dampfhammer auf zwei Beinen."""
    m = Mon('stempler', 'biped', .021, .05, rough=.002); m.meta['size'] = 1.9; m.meta['uv'] = 2; y = .95; e = '#5a6a88'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .62, 0)); m.bone('head', 'body', (0, 1.32, .05)); m.bone('jaw', 'head', (0, 1.34, .2)); m.cap((0, .78, 0), (0, 1.14, 0), .36, .4, e, 'body', L='plain', m=.7, ro=.35)
    for h in (.7, 1.26): ringe(m, (0, h, 0), (0, 1, 0), .385 if h < 1.2 else .36, .04, KUPFER, 'body', m=.85, ro=.25)
    m.ball((0, .97, .34), (.17, .17, .08), '#ff9a3a', 'body', m=-.9, n=14); zahnrad(m, (0, .97, .38), .2, .026, GOLD, 'body', 10); m.ell((0, 1.46, .06), (.22, .17, .2), e, 'head', m=.7, ro=.35); m.ell((0, 1.36, .14), (.19, .07, .15), KUPFER, 'jaw', m=.85, ro=.25, k=.01)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.ball((g * .09, 1.5, .235), .05, '#ffe05a', 'head', m=-.95, n=10); m.cap((g * .03, 1.55, .25), (g * .17, 1.6, .2), .03, .024, KUPFER, 'head', m=.85, k=0); m.cap((g * .2, 1.2, -.24), (g * .22, 1.72, -.3), .065, .08, KUPFER, 'body', m=.85, ro=.25, k=0); m.ball((g * .22, 1.76, -.3), .06, '#2a2030', 'body', n=8)
        sh, el, ha = (g * .44, 1.18, 0), (g * .64, .9, .05), (g * .64, .6, .2); m.bone('a' + s + '1', 'body', sh); m.bone('a' + s + '2', 'a' + s + '1', el); m.ball(sh, .15, GOLD, 'body', m=.85, ro=.25, n=12); m.cap(sh, el, .085, .085, e, 'a' + s + '1', m=.7, ro=.35, k=0); m.ball(el, .1, KUPFER, 'a' + s + '2', m=.85, n=10); m.cap(el, ha, .09, .09, e, 'a' + s + '2', m=.7, ro=.35, k=0); m.cap((ha[0], ha[1] - .02, ha[2]), (ha[0], ha[1] - .26, ha[2] + .06), .17, .19, EISEN, 'a' + s + '2', L='plain', m=.75, ro=.4, k=0); ringe(m, (ha[0], ha[1] - .03, ha[2]), (0, 1, -.2), .17, .03, GOLD, 'a' + s + '2', m=.9)
        hp, kn, ft = (g * .2, .58, 0), (g * .24, .32, .03), (g * .25, .1, .02); m.bone('l' + s + '1', 'body', hp); m.bone('l' + s + '2', 'l' + s + '1', kn); m.cap(hp, kn, .1, .09, e, 'l' + s + '1', m=.7, k=0); m.ball(kn, .1, KUPFER, 'l' + s + '2', m=.85, n=10); m.cap(kn, ft, .085, .1, e, 'l' + s + '2', m=.7, k=0); m.ell((ft[0], .09, .07), (.16, .09, .22), EISEN, 'l' + s + '2', m=.75, ro=.4, k=.01)
    m.build()
@mon
def ritzel():
    """Ritzelkäfer: flacher Käfer mit Zahnradpanzer."""
    m = Mon('ritzel', 'biped', .015, .05, rough=.0008); m.meta['size'] = .8; m.meta['uv'] = 2; y = .26
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, y, 0)); m.bone('head', 'body', (0, y, .24)); m.ell((0, y + .03, -.03), (.32, .17, .34), '#8a5ac8', 'body', L='plain', m=.55, ro=.22); zahnrad(m, (0, y + .17, -.03), .27, .034, GOLD, 'body', 12, 'y'); m.cap((0, y + .17, -.03), (0, y + .3, -.03), .05, .035, KUPFER, 'body', m=.85, k=0); m.ell((0, y, .28), (.18, .14, .15), '#4a3a68', 'head', m=.4, ro=.3)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.eye((g * .09, y + .06, .37), .065, '#4af0a0', 'head', (g * .2, .1, 1)); m.horn([(g * .05, y - .05, .4), (g * .14, y - .06, .5), (g * .05, y - .07, .56)], .032, GOLD, 'head', .006, 7, m=.9, ro=.2); m.horn([(g * .06, y + .12, .32), (g * .13, y + .28, .4), (g * .2, y + .32, .36)], .014, KUPFER, 'head', .012, 6); m.ball((g * .2, y + .32, .36), .03, '#ffe070', 'head', m=-.8, n=7)
        m.bone('l' + s + '1', 'body', (g * .22, y - .03, 0)); m.bone('l' + s + '2', 'l' + s + '1', (g * .42, y + .03, 0))
        for k in (-1, 0, 1): m.cap((g * .22, y - .03, k * .16 - .03), (g * .42, y + .03, k * .24 - .03), .03, .026, EISEN, 'l' + s + '1', m=.8, k=0); m.cap((g * .42, y + .03, k * .24 - .03), (g * .5, .03, k * .3 - .03), .026, .012, EISEN, 'l' + s + '2', m=.8, k=0)
    m.build()
@mon
def briefchen():
    """Ausgebüxter Eilbrief mit Flügeln."""
    m = Mon('briefchen', 'float', .015, .05, rough=.0008); m.meta['size'] = .8; m.meta['uv'] = 2; m.meta['fly'] = .8; y = .4; m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, y, 0)); m.bone('head', 'body', (0, y + .1, 0)); m.box((0, y, 0), (.3, .2, .05), .04, '#fff4dc', 'body', L='cloth', ro=.7)
    for g, s in ((1, 'l'), (-1, 'r')): m.cap((g * .29, y + .18, .06), (0, y - .02, .07), .012, .012, '#d8a870', 'body', k=0); m.eye((g * .09, y + .07, .07), .055, '#3a6ab0', 'body', (0, 0, 1)); m.bone('w' + s + '1', 'body', (g * .29, y + .05, 0)); m.wing((g * .28, y + .05, -.02), [(g * .5, y + .38, -.1), (g * .68, y + .24, -.14), (g * .66, y + .06, -.14), (g * .5, y - .04, -.1)], '#ffffff', 'w' + s + '1', '#ffd070', .2)
    m.ball((0, y - .05, .07), .06, '#d83a4a', 'body', ro=.3, n=12); m.build()

if __name__ == '__main__':
    for n in (sys.argv[1:] or REG): REG[n](); print(n)
