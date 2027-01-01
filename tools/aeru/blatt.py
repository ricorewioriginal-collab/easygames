#!/usr/bin/env python3
"""AERU – Halbfertige (Reich 7): Kinderzeichnungen, Tuscheklecks, Faltfuchs, Kreidemädchen, Pappritter; Radiergummis, Tintenteufel, Locher; das Vergessen; Papierflieger.
   Aufruf: python3 tools/aeru/blatt.py [namen …]  →  aeru/assets/mon/<id>.bin"""
import sys
import numpy as np
from drachen import Mon, S, Co, PI, TAU, lerpc, ringe
REG = {}
def mon(f): REG[f.__name__] = f; return f
INK, PAP, ROT, BLAU, GELB, GRUEN = '#2a2848', '#fff8ea', '#f0545a', '#3a8ae8', '#ffc83a', '#4ab86a'

def knochen(m, hoehe, schulter, huefte, W=.2, hw=.1, arm=.16):
    """Zweibeiner-Skelett, gibt Gelenkpunkte zurück"""
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, huefte + .06, 0)); m.bone('head', 'body', (0, hoehe, .01)); m.bone('jaw', 'head', (0, hoehe + .04, .1)); J = {}
    for g, s in ((1, 'l'), (-1, 'r')):
        sh, el, ha = (g * W, schulter, 0), (g * (W + arm * .7), schulter - arm, .03), (g * (W + arm * .6), schulter - arm * 1.9, .14); hp, kn, ft = (g * hw, huefte, 0), (g * hw * 1.1, huefte * .52, .03), (g * hw * 1.15, .05, .01)
        m.bone('a' + s + '1', 'body', sh); m.bone('a' + s + '2', 'a' + s + '1', el); m.bone('l' + s + '1', 'body', hp); m.bone('l' + s + '2', 'l' + s + '1', kn); J[s] = (sh, el, ha, hp, kn, ft)
    return J
def glieder(m, J, ra, rb, ca, cl, hand, schuh, L='plain', ro=.7, fuss=(.07, .05, .11)):
    for s, (sh, el, ha, hp, kn, ft) in J.items():
        m.cap(sh, el, ra, ra * .9, ca, 'a' + s + '1', L=L, ro=ro, k=.01); m.cap(el, ha, ra * .9, ra * .85, ca, 'a' + s + '2', L=L, ro=ro, k=.01); m.ball(ha, ra * 1.35, hand, 'a' + s + '2', ro=ro, n=12)
        m.cap(hp, kn, rb, rb * .92, cl, 'l' + s + '1', L=L, ro=ro, k=.01); m.cap(kn, ft, rb * .92, rb * .85, cl, 'l' + s + '2', L=L, ro=ro, k=.01); m.ell((ft[0], fuss[1], ft[2] + .05), fuss, schuh, 'l' + s + '2', L='leather', ro=.6, k=.01)
def mund(m, c, w, col=INK, b='head', r=.014, tief=.03): x, y, z = c; m.horn([(x - w, y, z - .01), (x, y - tief, z + .008), (x + w, y, z - .01)], r, col, b, r * .9, 7)
def falte(m, pts, tris, col, b, d=.012, ro=.8):
    """Gefaltetes Papier: flache Dreiecke mit Dicke, harte Kanten"""
    P, F, q = [], [], np.array(pts, float)
    for a, bb, c in tris:
        n = np.cross(q[bb] - q[a], q[c] - q[a]); n = n / (np.linalg.norm(n) + 1e-9) * d; i = len(P); P += [q[a] + n, q[bb] + n, q[c] + n, q[a] - n, q[c] - n, q[bb] - n]; F += [(i, i + 1, i + 2), (i + 3, i + 4, i + 5)]
        for u, v, w, x in ((0, 1, 3, 5), (1, 2, 5, 4), (2, 0, 4, 3)): F += [(i + u, i + w, i + v), (i + v, i + w, i + x)]
    m.raw(P, F, col, b, L='plain', ro=ro, smooth=False)

@mon
def strichel():
    """Strichel: Kinderzeichnung mit Kartoffelkopf, Strickbeinen, fünf dicken Fingern."""
    m = Mon('strichel', 'biped', .015, .05, rough=.003); m.meta['size'] = 1.3; m.meta['uv'] = 2; J = knochen(m, .92, .74, .36, .15, .09, .2)
    m.ell((0, .6, 0), (.17, .24, .13), ROT, 'body', L='cloth', ro=.8); m.cap((-.1, .4, 0), (.1, .4, 0), .1, .1, BLAU, 'body', L='cloth', ro=.8, k=.02); glieder(m, J, .034, .038, '#ffc8a0', INK, '#ffc8a0', GELB)
    for i in range(3): m.ball((0, .52 + i * .1, .125 - abs(i - 1) * .01), .026, GELB, 'body', n=10)
    for s, (sh, el, ha, *_ ) in J.items():
        for k in range(5): a = (k - 2) * .5; m.cap(ha, (ha[0] + S(a) * .1, ha[1] - .03 - Co(a) * .05, ha[2] + .07), .018, .016, '#ffc8a0', 'a' + s + '2', L='plain', k=.006)
    m.cap((0, .78, 0), (0, 1.0, 0), .045, .045, '#ffdcb8', 'body', L='plain', k=.02); H = 1.2; m.ell((0, H, 0), (.3, .27, .22), '#ffdcb8', 'head', L='plain', ro=.7); mund(m, (0, H - .09, .215), .14, ROT, r=.02, tief=.06)
    for g in (1, -1): m.ball((g * .11, H + .05, .19), .045, INK, 'head', ro=.3, n=12); m.ball((g * .1, H + .07, .228), .014, '#ffffff', 'head', n=7); m.ball((g * .2, H - .05, .165), (.05, .035, .02), '#ff9aa0', 'head', n=10); m.ball((g * .3, H, 0), .05, '#ffdcb8', 'head', n=10)
    for i in range(9): a = (i / 8 - .5) * 2.1; m.cap((S(a) * .24, H + Co(a) * .22, 0), (S(a) * .38, H + Co(a) * .4 + .02 * (i % 2), .03 * (-1) ** i), .018, .013, '#8a4a2a', 'head', L='hair', k=0)
    m.build()
@mon
def klecks():
    """Klecks: Tintentropfen mit Pinselhut, freundlich und etwas unförmig."""
    m = Mon('klecks', 'float', .016, .06, rough=.0005); m.meta['size'] = 1.2; m.meta['uv'] = 2; m.meta['fly'] = .05; c = '#3a3aa0'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .42, 0)); m.bone('head', 'body', (0, .8, 0)); m.ell((0, .38, 0), (.34, .32, .3), c, 'body', L='plain', ro=.08, k=.08); m.cap((0, .6, 0), (0, .92, 0), .25, .15, c, 'body', L='plain', ro=.08, k=.1)
    for i in range(9): a = i / 9 * TAU; r = .36 + .07 * (i % 3); m.ell((S(a) * r, .07, Co(a) * r * .9), (.1 + .03 * (i % 2), .05, .1), c, 'body', L='plain', ro=.08, k=.07)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.eye((g * .1, .68, .2), .085, '#ffb83a', 'body', (g * .2, .05, 1)); m.bone('a' + s + '1', 'body', (g * .28, .55, 0)); m.bone('a' + s + '2', 'a' + s + '1', (g * .42, .45, .06)); m.cap((g * .26, .55, 0), (g * .42, .45, .06), .07, .06, c, 'a' + s + '1', L='plain', ro=.08, k=.04); m.ball((g * .47, .44, .12), .085, c, 'a' + s + '2', ro=.08, n=12)
        m.bone('tail' + s, 'body', (g * .2, .2, -.2))
    mund(m, (0, .52, .29), .09, '#aab0ff', 'body', .018, .04); m.cap((0, .98, 0), (.02, 1.06, -.01), .16, .15, GELB, 'head', L='plain', m=.6, ro=.3, k=0); m.cap((.02, 1.06, -.01), (.05, 1.2, -.03), .14, .1, '#a8643a', 'head', L='leather', ro=.6, k=.01); m.horn([(.05, 1.2, -.03), (.09, 1.36, -.06), (.2, 1.5, -.1)], .1, '#e8d8c0', 'head', .01, 10, 'hair')
    m.build()
@mon
def faltin():
    """Faltin: Origamifuchs auf zwei Beinen, scharfe Papierkanten."""
    m = Mon('faltin', 'biped', .016, .04, rough=.0005); m.meta['size'] = 1.3; m.meta['uv'] = 2; J = knochen(m, .84, .72, .34, .17, .1, .17); o, h, w = '#ff8a3a', '#ffb06a', '#fff6e8'
    glieder(m, J, .04, .05, o, '#d86a2a', w, w, ro=.8); B = [(0, .86, .1), (-.2, .76, 0), (.2, .76, 0), (-.24, .34, .02), (.24, .34, .02), (0, .3, .17), (0, .8, -.13), (0, .32, -.15)]; m.ell((0, .56, 0), (.13, .22, .09), o, 'body', L='plain')
    falte(m, B, [(0, 3, 5), (0, 5, 4)], w, 'body'); falte(m, B, [(0, 1, 3), (0, 4, 2)], h, 'body'); falte(m, B, [(6, 3, 1), (6, 7, 3), (6, 2, 4), (6, 4, 7)], o, 'body')
    H = 1.02; K = [(0, H - .08, .42), (-.24, H + .06, .08), (.24, H + .06, .08), (0, H + .17, .1), (0, H - .17, .08), (0, H + .05, -.16)]; m.ell((0, H, .03), (.16, .12, .13), o, 'head', L='plain')
    falte(m, K, [(0, 3, 1), (0, 2, 3)], h, 'head'); falte(m, K, [(0, 1, 4), (0, 4, 2)], w, 'head'); falte(m, K, [(3, 5, 1), (3, 2, 5), (5, 4, 1), (5, 2, 4)], o, 'head'); m.ball((0, H - .075, .42), .035, INK, 'head', n=10)
    for g in (1, -1): falte(m, [(g * .08, H + .12, .06), (g * .25, H + .05, .02), (g * .23, H + .4, -.02)], [(0, 1, 2)], o, 'head', .02); falte(m, [(g * .12, H + .13, .085), (g * .22, H + .09, .055), (g * .22, H + .32, .02)], [(0, 1, 2)], '#ffe0c0', 'head', .008); m.ball((g * .12, H + .045, .2), .035, INK, 'head', n=10); m.ball((g * .115, H + .06, .228), .011, '#ffffff', 'head', n=6)
    m.bone('tail1', 'body', (0, .4, -.14)); m.bone('tail2', 'tail1', (0, .6, -.4)); T = [(0, .38, -.13), (-.13, .56, -.4), (.13, .56, -.4), (0, .66, -.3), (0, .86, -.52)]; falte(m, T, [(0, 1, 3), (0, 3, 2), (0, 2, 1)], o, 'tail1'); falte(m, T, [(1, 4, 3), (3, 4, 2), (2, 4, 1)], w, 'tail2'); m.build()
@mon
def kreida():
    """Kreida: Straßenkreide-Mädchen mit Zöpfen und Regenbogenkleid."""
    m = Mon('kreida', 'biped', .0155, .05, rough=.004); m.meta['size'] = 1.3; m.meta['uv'] = 2; J = knochen(m, .9, .78, .36, .15, .08, .17); sk = '#ffd8c0'
    for i, c in enumerate(('#ff8ab0', '#ffb86a', '#fff08a', '#8ae0a0', '#8ac8ff', '#c0a0ff')): y = .8 - i * .085; m.ell((0, y, 0), (.13 + i * .032, .06, .11 + i * .03), c, 'body', L='cloth', ro=.95, k=.012)
    glieder(m, J, .038, .042, sk, sk, sk, '#ff6a9a', ro=.9); m.cap((0, .82, 0), (0, .98, 0), .05, .05, sk, 'body', L='plain', k=.01); H = 1.15; m.ell((0, H, 0), (.22, .21, .2), sk, 'head', L='plain', ro=.9); hr = '#7a5ae0'
    m.ell((0, H + .05, -.045), (.24, .2, .2), hr, 'head', L='hair', ro=.9, k=.005); mund(m, (0, H - .075, .195), .07, '#e04a7a', r=.015, tief=.035)
    for i in range(6): a = (i / 5 - .5) * 1.7; m.cap((S(a) * .1, H + .2, .1), (S(a) * .2, H + .1, .165), .035, .018, hr, 'head', L='hair', ro=.9, k=.012)
    for g in (1, -1):
        m.eye((g * .082, H + .015, .158), .058, '#3ab0c8', 'head', (g * .2, 0, 1)); m.ball((g * .14, H - .05, .145), (.038, .026, .02), '#ff8a9a', 'head', n=9); m.ball((g * .23, H + .1, -.05), .05, GELB, 'head', n=10)
        m.horn([(g * .23, H + .1, -.05), (g * .36, H + .06, -.05), (g * .38, H - .12, -.02), (g * .34, H - .26, .02)], .07, hr, 'head', .02, 10, 'hair', ro=.9)
    sh, el, ha = J['r'][:3]; m.cap((ha[0], ha[1] - .1, ha[2] + .04), (ha[0], ha[1] + .16, ha[2] + .06), .035, .035, '#8ac8ff', 'ar2', L='plain', ro=.95, k=0); m.build()
@mon
def papp():
    """Pappo: Ritter aus Karton mit Klebeband, Schild aus einem Deckel."""
    m = Mon('papp', 'biped', .018, .03, rough=.002); m.meta['size'] = 1.55; m.meta['uv'] = 2; J = knochen(m, 1.02, .84, .4, .25, .13, .19); k, d, t = '#c89a68', '#a87a4a', '#e8dcb8'
    m.box((0, .67, 0), (.23, .25, .16), .02, k, 'body', L='cloth', ro=.95); m.box((0, .44, 0), (.2, .05, .14), .015, d, 'body', L='cloth', ro=.95); glieder(m, J, .055, .065, d, d, k, k, L='cloth', ro=.95, fuss=(.09, .06, .13))
    for s, (sh, el, ha, hp, kn, ft) in J.items(): m.box((sh[0] * 1.08, sh[1], 0), (.085, .08, .1), .015, k, 'body', L='cloth', ro=.95); m.box((kn[0], kn[1] + .01, .04), (.07, .06, .06), .012, k, 'l' + s + '1', L='cloth', ro=.95)
    m.box((0, .72, .165), (.235, .025, .008), .003, t, 'body', ro=.4, k=0); m.box((0, .67, .168), (.025, .24, .006), .003, t, 'body', ro=.4, k=0); m.box((0, .97, 0), (.09, .09, .09), .01, d, 'body', L='cloth', ro=.95); H = 1.26; m.box((0, H, 0), (.21, .22, .19), .015, k, 'head', L='cloth', ro=.95)
    m.box((0, H + .03, .19), (.16, .05, .02), .01, INK, 'head', k=0); [m.ball((g * .075, H + .03, .212), .032, '#ffe07a', 'head', m=-.9, n=10) for g in (1, -1)]; mund(m, (0, H - .09, .2), .08, INK, r=.013)
    for i in range(3): m.horn([(0, H + .2, -.02 - i * .05), (.0, H + .4 - i * .03, -.06 - i * .07), (0, H + .42 - i * .06, -.2 - i * .06)], .045, (ROT, GELB, BLAU)[i], 'head', .012, 8, 'hair')
    sh, el, ha = J['l'][:3]; c = (ha[0] + .05, ha[1] + .08, ha[2] + .08); m.ball(c, (.2, .2, .03), d, 'al2', L='cloth', ro=.95, n=22); ringe(m, (c[0], c[1], c[2] + .02), (0, 0, 1), .19, .018, t, 'al2'); st = [(c[0] + S(i * PI / 5) * (.12 if i % 2 == 0 else .055), c[1] + Co(i * PI / 5) * (.12 if i % 2 == 0 else .055), c[2] + .045) for i in range(10)] + [(c[0], c[1], c[2] + .05)]
    falte(m, st, [(10, (i + 1) % 10, i) for i in range(10)], GELB, 'al2', .008); x, y, z = J['r'][2]; m.box((x, y + .3, z + .1), (.03, .32, .012), .008, t, 'ar2', L='cloth', k=0); m.box((x, y + .02, z + .1), (.1, .022, .02), .008, d, 'ar2', L='cloth', k=0); m.build()

@mon
def radierling():
    """Radierling: zweifarbiger Radiergummi mit Beinchen und schiefem Grinsen."""
    m = Mon('radierling', 'biped', .015, .04, rough=.002); m.meta['size'] = .95; m.meta['uv'] = 2; J = knochen(m, .6, .5, .2, .3, .14, .13); m.box((0, .46, 0), (.28, .26, .17), .06, '#ff9ab0', 'body', L='plain', ro=.9); m.box((0, .68, 0), (.285, .1, .175), .05, '#6a9ae8', 'body', L='plain', ro=.9, k=.005); m.box((0, .45, 0), (.295, .09, .185), .02, '#fff6ea', 'body', L='cloth', ro=.7, k=.004)
    glieder(m, J, .03, .035, INK, INK, '#ff9ab0', INK, fuss=(.07, .045, .1)); mund(m, (.01, .36, .175), .12, INK, 'body', .02, -.04)
    for g in (1, -1): m.eye((g * .1, .58, .165), .075, '#d83a5a', 'body', (g * .1, 0, 1)); m.cap((g * .02, .63, .24), (g * .2, .71, .21), .022, .016, INK, 'body', k=0)
    m.build()
@mon
def fusselchen():
    """Fussel: fliegender Radierkrümel-Knäuel."""
    m = Mon('fusselchen', 'float', .014, .05, rough=.003); m.meta['size'] = .8; m.meta['uv'] = 2; m.meta['fly'] = .9; y = .45; m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, y, 0)); m.ell((0, y, 0), (.2, .19, .19), '#c8b8c8', 'body', L='hair', ro=1)
    for i in range(34): a, b = i * 2.4, (i / 33 - .5) * 2.6; d = (S(a) * Co(b), S(b), Co(a) * Co(b)); q = .16; e = .34 + .07 * (i % 3); m.horn([tuple(v * q + (y if j == 1 else 0) for j, v in enumerate(d)), (d[0] * .27 + .04 * S(i), y + d[1] * .27 + .04 * Co(i), d[2] * .27), (d[0] * e, y + d[1] * e - .05, d[2] * e)], .04, ('#e8a0b0', '#b8a8c0', '#f4e8ec', '#8aa0d0')[i % 4], 'body', .016, 6)
    for g, s in ((1, 'l'), (-1, 'r')): m.eye((g * .09, y + .03, .19), .07, '#8a3ac8', 'body', (g * .15, 0, 1)); m.bone('w' + s + '1', 'body', (g * .2, y, 0))
    mund(m, (0, y - .1, .215), .06, INK, 'body', .014, -.03); m.build()
@mon
def tintenteufel():
    """Tintenteufel: tropfender Kobold aus schwarzer Tusche."""
    m = Mon('tintenteufel', 'biped', .016, .07, rough=.0005); m.meta['size'] = 1.2; m.meta['uv'] = 2; J = knochen(m, .74, .62, .28, .2, .11, .2); c = '#1c1a34'; m.ell((0, .5, 0), (.22, .24, .18), c, 'body', L='plain', ro=.08); m.ell((0, .9, .02), (.25, .22, .22), c, 'head', L='plain', ro=.08, k=.06); glieder(m, J, .05, .06, c, c, c, c, ro=.08)
    for i in range(7): a = i * .9; m.horn([(S(a) * .2, .45, Co(a) * .16), (S(a) * .24, .3, Co(a) * .2), (S(a) * .23, .2 - .04 * (i % 3), Co(a) * .2)], .05, c, 'body', .03, 7, ro=.08)
    for g in (1, -1): m.ball((g * .1, .94, .2), .055, '#ff5a6a', 'head', m=-.95, n=10); m.cap((g * .03, 1.01, .22), (g * .18, 1.06, .17), .024, .014, '#4a48a0', 'head', k=0); m.horn([(g * .15, 1.06, 0), (g * .27, 1.24, .0), (g * .22, 1.4, .05)], .07, c, 'head', .01, 9, ro=.08)
    for i in range(6): x = (i - 2.5) * .045; m.horn([(x, .84, .21), (x, .79 - .02 * (i % 2), .225)], .02, '#fff8ea', 'head', .004, 5)
    m.bone('tail1', 'body', (0, .4, -.15)); m.horn([(0, .4, -.15), (0, .3, -.4), (.05, .5, -.58), (.02, .66, -.5)], .05, c, 'tail1', .03, 10, ro=.08); m.build()
@mon
def lochmaul():
    """Lochmaul: schwerer Locher auf Beinen, schnappt zu."""
    m = Mon('lochmaul', 'biped', .021, .04, rough=.001); m.meta['size'] = 1.7; m.meta['uv'] = 2; J = knochen(m, 1.0, .9, .42, .46, .24, .24); c, e = '#3a9a90', '#9aa4b8'; m.box((0, .7, 0), (.44, .15, .34), .06, c, 'body', L='plain', m=.35, ro=.3); m.box((0, .84, .05), (.4, .03, .36), .02, e, 'body', L='plain', m=.85, ro=.25, k=.005)
    m.box((0, 1.16, -.02), (.43, .13, .36), .08, c, 'head', rot=(-.28, 0, 0), L='plain', m=.35, ro=.3); m.cap((-.4, .95, -.3), (.4, .95, -.3), .07, .07, e, 'body', m=.85, ro=.25, k=.01); glieder(m, J, .075, .1, e, e, c, '#2a2a40', ro=.35, fuss=(.16, .09, .22))
    for i in range(7): x = (i - 3) * .11; m.horn([(x, 1.0, .3), (x, .88, .33)], .045, '#f4f6ff', 'head', .01, 7, m=.6, ro=.2)
    for g in (1, -1): m.ball((g * .17, 1.27, .29), .085, '#ffe05a', 'head', m=-.6, n=12); m.ball((g * .17, 1.27, .36), .035, INK, 'head', n=8); m.cap((g * .05, 1.36, .33), (g * .29, 1.42, .27), .035, .026, '#2a5a58', 'head', k=0)
    m.build()
@mon
def vergessen():
    """Das Vergessen: der erste Radiergummi. Hoher blasser Riese, Kanten abgerieben, halb weggewischtes Gesicht, Umhang aus leeren Seiten."""
    m = Mon('vergessen', 'float', .03, .09, rough=.003); m.meta['size'] = 3; m.meta['uv'] = 2; m.meta['fly'] = .25; w, g1, bl = '#f2eef4', '#cfc6d8', '#9ab0d8'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, 1.3, 0)); m.bone('head', 'body', (0, 2.3, .03)); m.bone('jaw', 'head', (0, 2.3, .2)); m.box((0, 1.5, 0), (.5, .66, .34), .16, w, 'body', L='plain', ro=.95); m.box((0, 1.5, 0), (.515, .3, .355), .05, bl, 'body', L='cloth', ro=.8, k=.01)
    for i in range(18): # Umhang aus Seiten
        a = (i / 17 - .5) * 4.7 + PI; r = .56 + .05 * (i % 2); l = .15 + .16 * (i % 3); q = [(S(a - .2) * r, 2.05, Co(a - .2) * r * .8), (S(a + .2) * r, 2.05, Co(a + .2) * r * .8), (S(a + .17) * (r + .36), l, Co(a + .17) * (r + .3)), (S(a - .17) * (r + .36), l + .1, Co(a - .17) * (r + .3))]; falte(m, q, [(0, 1, 2), (0, 2, 3)], PAP if i % 2 else '#e6e0ee', 'body', .014, .95)
    for i in range(5): a = i / 5 * TAU; b = 'tail' + str(i + 1) if i < 2 else 'body'; i < 2 and m.bone(b, 'body', (S(a) * .2, .8, Co(a) * .2)); m.horn([(S(a) * .25, .95, Co(a) * .2), (S(a) * .33, .5, Co(a) * .3), (S(a) * .2, .14, Co(a) * .2)], .2, w, b, .03, 9, ro=.95)
    H = 2.68; m.box((0, H, 0), (.36, .4, .28), .15, w, 'head', L='plain', ro=.95); m.box((.1, H + .36, .02), (.3, .07, .22), .06, g1, 'head', rot=(0, 0, -.25), L='plain', ro=.95, k=.04); m.ball((.14, H + .05, .275), .085, '#3a4468', 'head', ro=.15, n=16); m.ball((.155, H + .08, .345), .025, '#ffffff', 'head', n=8); m.cap((.02, H + .2, .28), (.26, H + .17, .26), .022, .012, '#8a84a8', 'head', k=0)
    for i in range(4): m.cap((-.24 + i * .03, H + .1 - i * .05, .285), (-.06 + i * .015, H + .07 - i * .045, .292), .014, .01, '#c8c4d8', 'head', k=0) # weggewischtes Auge
    m.horn([(.02, H - .19, .29), (.12, H - .2, .295), (.2, H - .17, .28)], .02, '#6a6488', 'head', .008, 7)
    for g, s in ((1, 'l'), (-1, 'r')):
        sh, el, ha = (g * .6, 1.98, 0), (g * .92, 1.5, .1), (g * .86, 1.02, .42); m.bone('a' + s + '1', 'body', sh); m.bone('a' + s + '2', 'a' + s + '1', el); m.ell(sh, (.2, .18, .2), w, 'body', L='plain', ro=.95); m.cap(sh, el, .13, .11, w, 'a' + s + '1', L='plain', ro=.95); m.cap(el, ha, .11, .13, w, 'a' + s + '2', L='plain', ro=.95); m.box(ha, (.15, .17, .12), .06, w, 'a' + s + '2', L='plain', ro=.95)
        for k in range(4): m.cap((ha[0] + (k - 1.5) * .075, ha[1] - .1, ha[2] + .06), (ha[0] + (k - 1.5) * .1, ha[1] - .36, ha[2] + .16), .045, .03, (w, '#ffb0c0')[k % 2], 'a' + s + '2', L='plain', ro=.95, k=.02)
    m.build()
@mon
def flieger():
    """Papierflieger: Reittier aus einem gefalteten Karoblatt."""
    m = Mon('flieger', 'fish', .03, .05, rough=0); m.meta['size'] = 2; m.meta['uv'] = 2; y = .5; m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, y, 0)); m.bone('tail1', 'body', (0, y, -.8)); m.bone('tail2', 'tail1', (0, y, -1.3)); m.ell((0, y - .1, -.3), (.03, .1, .9), PAP, 'body', L='plain', ro=.9)
    P = [(0, y, 1.7), (0, y - .34, -1.2), (0, y, -1.2)]; falte(m, P, [(0, 1, 2)], '#e8e4f4', 'body', .03)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.bone('f' + s, 'body', (g * .3, y, 0)); m.bone('f' + s + '2', 'f' + s, (g * .9, y, 0)); falte(m, [(0, y, 1.7), (0, y, -1.2), (g * .55, y + .07, -1.2)], [(0, 1, 2)], PAP, 'body', .018, .9); falte(m, [(0, y, 1.7), (g * .55, y + .07, -1.2), (g * 1.55, y + .2, -1.25)], [(0, 1, 2)], '#f4f8ff', 'f' + s, .018, .9)
        for i in range(5): t = .25 + i * .16; z = 1.7 - t * 2.9; m.cap((g * .05, y + .03, z), (g * 1.5 * t, y + .03 + .18 * t, z), .008, .008, '#8ab8e8', 'body' if i < 2 else 'f' + s, k=0)
        m.cap((g * .12, y + .05, 1.2), (g * .5, y + .09, -1.15), .014, .014, ROT, 'body', k=0)
    m.build()

if __name__ == '__main__':
    for n in (sys.argv[1:] or REG): REG[n](); print(n)
