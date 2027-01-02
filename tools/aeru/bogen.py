#!/usr/bin/env python3
"""AERU – Urdrachen und Gegner nach RiCARDOs Bildbögen (Formen eigen aufgebaut). Aufruf: python3 tools/aeru/bogen.py [namen …]  →  aeru/assets/mon/<id>.bin"""
import sys
import numpy as np
from drachen import Mon, S, Co, PI, TAU, lerpc, ringe, legs
from uhrwerk import zahnrad
REG = {}
def mon(f): REG[f.__name__] = f; return f
def bahn(P, t):
    """Punkt auf einem Linienzug, t 0 bis 1"""
    k = t * (len(P) - 1); i = min(int(k), len(P) - 2); u = k - i; return tuple(a + (b - a) * u for a, b in zip(P[i], P[i + 1]))

def beine(m, H, L, W, sk, kl, fuss, Lc, r=1.0):
    """Kräftige Schenkel, schlanke Fesseln, breite Pranken"""
    for n, z in (('f', L), ('b', -L)):
        for g, s in ((1, 'l'), (-1, 'r')):
            a = n + s; h = n == 'b'; hip = (g * W * .82, H * .98, z); knee = (g * W * 1.22, H * .52, z + (.2 if h else -.12)); fe = (g * W * 1.16, H * .2, z + (-.1 if h else .04)); ft = (g * W * 1.16, .09, z + .06)
            m.bone(a + '1', 'body', hip); m.bone(a + '2', a + '1', knee); m.cap(hip, knee, (.31 if h else .25) * r, .15 * r, sk, a + '1', **Lc); m.ell(tuple(x * .7 + y * .3 for x, y in zip(hip, knee)), (.2 * r, .32 * r, (.34 if h else .26) * r), sk, a + '1', **Lc)
            m.cap(knee, fe, .15 * r, .095 * r, sk, a + '2', **Lc); m.cap(fe, ft, .1 * r, .11 * r, sk, a + '2', **Lc); m.ell((ft[0], .085, ft[2] + .12), (.17 * r, .09, .2), fuss, a + '2', **Lc)
            for k in (-1, 0, 1): x = ft[0] + k * .11; m.cap((x, .08, ft[2] + .2), (x + k * .02, .065, ft[2] + .34), .062 * r, .05 * r, fuss, a + '2', **Lc); m.horn([(x + k * .02, .1, ft[2] + .36), (x + k * .03, .1, ft[2] + .46), (x + k * .03, .01, ft[2] + .54)], .045, kl, a + '2', .004, 7, ro=.25)
            m.horn([(ft[0], .3, fe[2] - .08), (ft[0], .34, fe[2] - .2), (ft[0], .28, fe[2] - .26)], .04, kl, a + '2', .004, 6)

def urdrache(id, sk, dk, be, hn, wg, ey, art='klassik', glanz=None, farben=None, jung=False):
    """Große, stolze Urdrachen (Schulter 1,8 m, Kopf 3 m): langer Hals, mächtige Schwingen. art = Hörner, Kamm, Schwanzspitze und Besonderheit."""
    m = Mon(id, 'quad', .072 if jung else .036, .1, rough=.004); m.meta['size'] = 2.6; m.meta['uv'] = 2; Y = 1.3
    metall = art == 'uhrwerk'; kn = art == 'knochen'; Lc = dict(L='plain' if metall or kn else 'scale', m=.8 if metall else .05, ro=.3 if metall else .5, k=.03 if kn else None)
    F = (lambda t: farben[min(len(farben) - 1, int(t * len(farben)))]) if farben else (lambda t: sk)
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, Y, 0)); m.bone('neck', 'body', (0, Y + .35, .62)); m.bone('head', 'neck', (0, 2.72, 1.08)); m.bone('jaw', 'head', (0, 2.64, 1.3))
    m.bone('tail1', 'body', (0, Y - .1, -.9)); m.bone('tail2', 'tail1', (0, .72, -1.7)); m.bone('tail3', 'tail2', (0, .42, -2.5)); m.bone('wl', 'body', (.3, Y + .5, .25)); m.bone('wr', 'body', (-.3, Y + .5, .25))
    HA = [(0, Y + .22, .62), (0, Y + .72, .98), (0, Y + 1.12, 1.02), (0, 2.74, 1.08)]; SW = [(0, Y - .08, -.85), (0, .76, -1.65), (0, .42, -2.45), (0, .5, -3.15)]
    if kn:  # Gerippe: Wirbel, Rippen, Schulterblätter
        for i in range(14): t = i / 13; z = .7 - t * 1.6; m.ell((0, Y + .28 + .05 * S(t * PI), z), (.1, .13, .085), sk, 'body', **Lc)
        m.cap((0, Y + .26, .7), (0, Y + .26, -.9), .07, .07, dk, 'body', **Lc)
        for i in range(7):
            z = .58 - i * .17; r = .46 - abs(i - 2) * .04
            for g in (1, -1): m.horn([(0, Y + .28, z), (g * r, Y + .1, z), (g * r * .95, Y - .25, z + .05), (g * .08, Y - .42, z + .1)], .05, sk, 'body', .03, 8, 'plain', ro=.55)
        m.cap((0, Y - .42, .7), (0, Y - .38, -.5), .06, .05, sk, 'body', **Lc); m.ball((0, Y - .05, .25), .2, glanz, 'body', m=-.9, n=14); m.ell((0, Y + .05, -.75), (.34, .24, .24), sk, 'body', **Lc); m.ell((0, Y + .2, .6), (.38, .2, .2), sk, 'body', **Lc)
        for i in range(10): p = bahn(HA, i / 9); m.ell(p, (.12 - i * .004, .1, .12), sk, 'neck', **Lc)
        for a, b in zip(HA, HA[1:]): m.cap(a, b, .06, .06, dk, 'neck', **Lc)
        for i in range(20): t = i / 19; p = bahn(SW, t); b = 'tail1' if t < .34 else 'tail2' if t < .67 else 'tail3'; m.ell(p, (.13 * (1 - t * .7),) * 3, sk, b, **Lc)
        for (a, b), n in zip(zip(SW, SW[1:]), ('tail1', 'tail2', 'tail3')): m.cap(a, b, .05, .03, dk, n, **Lc)
    else:
        m.ell((0, Y + .08, .42), (.47, .55, .52), F(.35), 'body', **Lc); m.ell((0, Y, -.1), (.42, .47, .6), F(.5), 'body', **Lc); m.ell((0, Y - .04, -.58), (.45, .46, .46), F(.62), 'body', **Lc)
        rr = [.38, .27, .22, .19]
        for i in range(3): m.cap(HA[i], HA[i + 1], rr[i], rr[i + 1], F(.28 - i * .09), 'neck', **Lc)
        rs = [.36, .22, .13, .05]
        for i, n in enumerate(('tail1', 'tail2', 'tail3')): m.cap(SW[i], SW[i + 1], rs[i], rs[i + 1], F(.7 + i * .1), n, **Lc)
        VB = [(0, 2.62, 1.2), (0, 2.28, 1.2), (0, Y + .72, 1.17), (0, Y + .42, 1.05), (0, Y + .08, .93), (0, Y - .22, .7), (0, Y - .38, .2), (0, Y - .36, -.4)]; VR = [.1, .15, .2, .26, .31, .3, .27, .2]; bm = dict(L='plain', m=.85 if metall else .5 if art == 'sonne' else 0, ro=.3 if metall else .5)
        for i in range(7): m.cap(tuple(c - d for c, d in zip(VB[i], (0, 0, VR[i] * .72))), tuple(c - d for c, d in zip(VB[i + 1], (0, 0, VR[i + 1] * .72))), VR[i], VR[i + 1], be, 'neck' if i < 2 else 'body', k=.02, **bm)
        for i in range(13):
            t = i / 16; p = bahn(VB, t); u = t * 7; j = min(6, int(u)); q = VR[j] + (VR[j + 1] - VR[j]) * (u - j); zc = p[2] - q * .72; m.horn([(S(w) * (q + .006), p[1] - .03 * Co(w) + .01, zc + Co(w) * (q + .006)) for w in (-1.3, -.65, 0, .65, 1.3)], .02, lerpc(be, '#5a2a1a', .3), 'neck' if t < .3 else 'body', .02, 5, 'plain', m=bm['m'])
    H = 2.86; hc = F(.02); m.ell((0, H, 1.16), (.25, .22, .29), hc, 'head', **Lc); m.cap((0, H - .03, 1.32), (0, H - .085, 1.52), .2, .15, hc, 'head', **Lc); m.ell((0, H - .05, 1.55), (.155, .1, .11), hc, 'head', **Lc)
    m.cap((0, H - .17, 1.2), (0, H - .2, 1.45), .14, .1, sk if kn else be, 'jaw', k=.02, L='plain', ro=.55); m.ell((0, H - .165, 1.42), (.17, .014, .24), '#4a1426', 'head', cut=True, k=-.015)
    for g, s in ((1, 'l'), (-1, 'r')):
        w = 'w' + s
        if kn or metall: m.ball((g * .17, H + .05, 1.33), .07, ey, 'head', m=-.95, n=10)
        else: m.eye((g * .15, H + .05, 1.32), .122 if jung else .098, ey, 'head', (g * .6, .08, 1), slit=True)
        m.horn([(g * .09, H + .2, 1.38), (g * .17, H + .2, 1.34), (g * .25, H + .15, 1.2)] if jung else [(g * .07, H + .115, 1.44), (g * .17, H + .165, 1.36), (g * .25, H + .17, 1.16)], .035 if jung else .05, dk, 'head', .015, 7, 'scale', flat=.6); m.horn([(g * .055, H + .015, 1.62), (g * .075, H + .055, 1.58)], .03, dk, 'head', .012, 6)
        for k in range(1 if jung else 2): m.horn([(g * (.1 + k * .03), H - .15, 1.57 - k * .12), (g * (.105 + k * .03), H - .2, 1.575 - k * .12)], .018, '#fff6e0', 'head', .003, 5)
        # Hörner
        if art == 'blatt':
            m.horn([(g * .12, H + .14, 1.08), (g * .2, H + .34, .9), (g * .24, H + .46, .6), (g * .2, H + .5, .34)], .075, hn, 'head', .006, 10, 'hair', ridge=.06)
            for k in range(4): a = .3 + k * .35; m.horn([(g * .18, H + .02 - k * .05, 1.02), (g * (.36 + .05 * k), H + .16 - k * .12, .84), (g * (.42 + .06 * k), H + .12 - k * .16, .6)], .085, wg, 'head', .004, 7, 'leather', flat=.22)
        elif art == 'eis':
            for k in range(4): m.crystal((g * (.09 + .05 * k), H + .1 - .07 * k, 1.0), (g * (.25 + .25 * k), .7 - .25 * k, -1), .62 - .09 * k, .075 - .008 * k, hn, 'head', m=-.35)
        elif art == 'sonne':
            for k in range(3): m.horn([(g * (.1 + .04 * k), H + .13 - .07 * k, 1.05), (g * (.2 + .1 * k), H + .36 - .14 * k, .82), (g * (.22 + .13 * k), H + .56 - .22 * k, .5)], .065, hn, 'head', .004, 9, 'plain', m=.75, ro=.25, ridge=.04)
        elif art == 'nacht':
            m.horn([(g * .12, H + .13, 1.08), (g * .26, H + .3, .84), (g * .34, H + .6, .7), (g * .2, H + .78, .86)], .075, hn, 'head', .004, 10, ridge=.07); m.horn([(g * .18, H + .02, 1.02), (g * .36, H + .04, .8), (g * .44, H + .2, .58)], .05, hn, 'head', .004, 8)
        elif art == 'prisma':
            for k in range(3): m.crystal((g * (.1 + .05 * k), H + .1 - .07 * k, 1.02), (g * (.3 + .3 * k), .8 - .3 * k, -.9), .56 - .1 * k, .07, ('#8af0ff', '#ffb0f0', '#fff09a')[k], 'head', m=-.5)
        elif metall:
            m.horn([(g * .14, H + .1, 1.08), (g * .26, H + .24, .8), (g * .26, H + .3, .44)], .06, hn, 'head', .02, 8, m=.9, ro=.2); zahnrad(m, (g * .25, H, 1.1), .13, .03, '#f0b848', 'head', 9, 'x')
        elif art == 'klassik':
            m.horn([(g * .12, H + .1, 1.06), (g * .24, H + .25, .88), (g * .33, H + .3, .62), (g * .31, H + .42, .42), (g * .2, H + .52, .4)], .1, hn, 'head', .006, 16, 'plain', ridge=.13, ro=.55)
            for k in range(5): m.horn([(g * (.17 - .01 * k), H + .1 - .07 * k, 1.1 - .02 * k), (g * (.26 + .02 * k), H + .1 - .1 * k, .92), (g * (.3 + .02 * k), H + .12 - .11 * k, .72)], .062, (sk, '#f08a2a')[k % 2], 'head', .004, 7, 'plain', flat=.35)
            m.horn([(g * .04, H + .18, 1.2), (g * .06, H + .36, 1.1), (g * .05, H + .44, .9)], .07, '#f08a2a', 'head', .004, 7, 'plain', flat=.35)
        else:
            m.horn([(g * .12, H + .13, 1.06), (g * .24, H + .3, .82), (g * .3, H + .36, .48), (g * .27, H + .32, .22)], .08, hn, 'head', .005, 10, ridge=.08); m.horn([(g * .2, H - .02, 1.06), (g * .36, H - .02, .86), (g * .42, H + .06, .66)], .05, hn, 'head', .004, 8); m.horn([(g * .18, H - .14, 1.1), (g * .3, H - .2, .94), (g * .34, H - .17, .78)], .04, hn, 'head', .004, 7)
        # Schwingen: Arm und vier Finger
        W0, W1 = (g * .34, Y + .46, .25), (g * .78, Y + 1.5, .12); T4 = [(g * 1.5, Y + 2.2, -.2), (g * 2.35, Y + 1.75, -.75), (g * 2.3, Y + .95, -1.25), (g * 1.55, Y + .4, -1.4), (g * .7, Y + .3, -1.05)]
        ac = hn if art in ('sonne', 'uhrwerk') else dk; m.cap(W0, W1, .13, .075, ac if metall else sk, w, **Lc); m.horn([W1, (g * .8, Y + 1.72, .2), (g * .74, Y + 1.84, .32)], .05, hn, w, .004, 7)
        if art != 'knochen': m.wing(W1, T4, wg, w, ac, .17); m.wing(W0, [W1, T4[4]], wg, w, ac, .1)
        else: m.wing(W1, T4[:3], wg, w, sk, .34)
        for t in T4: m.horn([W1, (W1[0] * .5 + t[0] * .5, W1[1] * .5 + t[1] * .5 + .08, W1[2] * .5 + t[2] * .5), t], .062, ac if not kn else sk, w, .012, 7, 'plain' if metall or kn else 'leather', m=.8 if metall else 0)
        if metall: zahnrad(m, (g * .48, Y + .15, .42), .24, .05, '#f0b848', 'body', 11, 'x'); m.ball((g * .53, Y + .15, .42), .11, glanz, 'body', m=-.9, n=14); m.ball((g * .44, Y - .05, -.62), .09, glanz, 'body', m=-.9, n=12); ringe(m, (g * .44, Y - .05, -.62), (1, 0, 0), .13, .03, hn, 'body', m=.9, ro=.2)
        if art in ('glut', 'nacht'):  # leuchtende Adern
            for i in range(11):
                z = .7 - i * .14; y = Y + .15 * S(i * 2.1); r = .455 - .05 * abs(S(i)); a = [(g * r, y + .12, z), (g * (r + .03), y, z - .08), (g * r, y - .14, z - .03)]; m.horn(a, .034, glanz, 'body', .01, 5, m=-.95)
            for i in range(6): p = bahn(HA, i / 6); m.horn([(g * .24, p[1], p[2] - .05), (g * .25, p[1] + .1, p[2]), (g * .2, p[1] + .22, p[2] - .05)], .016, glanz, 'neck', .005, 5, m=-.95)
            for i in range(4): p = bahn(SW, i / 7); m.horn([(g * (.3 - .05 * i), p[1] + .05, p[2]), (g * (.3 - .05 * i), p[1] - .03, p[2] - .14), (g * (.25 - .05 * i), p[1] + .07, p[2] - .28)], .018, glanz, 'tail1' if i < 2 else 'tail2', .005, 5, m=-.95)
    # Rückenkamm
    if not kn:
        for i in range(19):
            t = i / 18; p = bahn(HA[::-1], t / .3) if t < .3 else (0, Y + .5 - (t - .3) * .2, .55 - (t - .3) / .3 * 1.3) if t < .6 else bahn(SW, (t - .6) / .4); q = (.2 if t < .3 else .02 if t < .6 else .3 * (1 - (t - .6) / .46)); b = 'neck' if t < .3 else 'body' if t < .6 else 'tail1' if t < .73 else 'tail2' if t < .87 else 'tail3'; h = .24 * (1 - t * .55); zb = -.12 if t < .3 else 0
            a, e = (0, p[1] + q * .8 - .02, p[2] + zb), (0, p[1] + q + h, p[2] + zb - h * .9)
            if art in ('eis', 'prisma'): m.crystal(a, (0, .8, -.6), h * 1.25, .05, hn if art == 'eis' else farben[i % len(farben)], b, m=-.4)
            elif art == 'blatt': m.horn([a, (0, (a[1] + e[1]) / 2 + .05, a[2] - .02), e], .07, wg, b, .004, 7, 'leather', flat=.25)
            else: m.horn([a, (0, (a[1] + e[1]) / 2 + .04, a[2] - h * .25), e], .075 if art == 'klassik' else .055, ('#f08a2a', '#d0381e')[i % 2] if art == 'klassik' else hn, b, .004, 7, 'plain', m=.8 if metall or art == 'sonne' else 0, ro=.3, flat=.4)
    def gurt(c, gc, metallc, duenn=.055):
        R = [(S(a) * .47, Y + .52 - .3 * (1 + Co(a)) * .5 + .02, Y * 0 + .5 + Co(a) * .58) for a in np.linspace(0, TAU, 25)]; m.horn(R, duenn, c, 'body', duenn, 40, 'leather', flat=.45, ro=.5)
        m.crystal((0, Y + .22, 1.1), (0, .1, 1), .05, .12, metallc, 'body', m=.85, n=4); m.crystal((0, Y + .22, 1.14), (0, .1, 1), .06, .085, gc, 'body', m=-.3, n=4)
    def wirbel(c, r, ax, bn, t=.018, n=16, dreh=2.6):  # leuchtende Spirale auf der Flanke
        P = [(c[0] + ax * .012 * S(i / n * PI), c[1] + r * (i / n) * S(i / n * TAU * dreh / 2), c[2] + r * (i / n) * Co(i / n * TAU * dreh / 2)) for i in range(n + 1)]; m.horn(P, t, glanz, bn, t * .5, 26, m=-.95)
    if art == 'klassik': gurt('#5a3a26', '#ffa02a', '#d8c8a8')
    if art == 'eis': gurt('#5a4034', '#3ab8ff', '#c8d4e4')
    if art == 'blatt':
        gurt('#d8a83a', '#ffb02a', '#e8c05a', .022)
        for k in range(5): a = k / 5 * TAU; m.ell((.36 + .0, Y + .36, .8), (.01, .01, .01), sk, 'body', **Lc) if not k else None; m.horn([(.34, Y + .36, .8), (.4 + .02 * S(a), Y + .36 + .08 * Co(a), .88 + .06 * S(a)), (.42 - .09 * S(a), Y + .36 + .17 * Co(a), .9 + .13 * S(a))], .06, '#ff9ac0', 'body', .03, 6, 'plain', flat=.35)
        m.ball((.4, Y + .36, .88), .04, '#ffd84a', 'body', ro=.5)
        for g, sd in ((1, 'l'), (-1, 'r')): ringe(m, (g * .44, .33, .58), (0, 1, 0), .13, .022, '#d8a83a', 'f' + sd + '2', m=.7, ro=.35)
    if art == 'nacht':
        for g, sd in ((1, 'l'), (-1, 'r')): wirbel((g * .505, Y + .1, .5), .17, g, 'body'); wirbel((g * .475, Y + .02, -.52), .15, g, 'body'); wirbel((g * 1.45, Y + 1.35, -.42), .2, g, 'w' + sd, .024)
    # Schwanzspitze
    x, y, z = SW[3]
    if art == 'eis': [m.crystal((0, y, z + .1), (S(a) * .6, .5 + .2 * Co(a), -1), .5, .08, hn, 'tail3', m=-.4) for a in (-1.3, 0, 1.3)]
    elif art == 'blatt': [m.horn([(0, y, z + .05), (S(a) * .22, y + .12 + .06 * Co(a), z - .18), (S(a) * .3, y + .1, z - .45)], .1, wg, 'tail3', .004, 7, 'leather', flat=.22) for a in (-1.4, -.6, .6, 1.4)]
    elif metall: zahnrad(m, (0, y, z - .1), .2, .05, '#f0b848', 'tail3', 9, 'x')
    elif kn: m.horn([(0, y, z), (0, y + .2, z - .15), (0, y + .5, z - .1)], .07, sk, 'tail3', .004, 8)
    elif art == 'prisma': [m.crystal((0, y, z + .05), (S(a), .5 + Co(a) * .4, -1), .42, .07, c, 'tail3', m=-.5) for a, c in ((-1, '#ff9ad0'), (0, '#8af0ff'), (1, '#fff09a'))]
    elif art == 'klassik': [m.horn([(0, y, z + .12 + k * .14), (S(a) * .12, y + .12 + .05 * k, z - .05 + k * .1), (S(a) * .2, y + .36 + .05 * Co(a), z - .22 + k * .16), (S(a) * .14, y + .6 - .08 * abs(a), z - .2 + k * .18)], .11, ('#ff7a1e', '#ffb02a', '#f0501a')[k % 3], 'tail3', .004, 9, 'plain', m=-.15, flat=.45) for k, a in enumerate((-.9, 0, .9, -.4, .4))]
    else: m.horn([(-.24, y + .06, z - .02), (0, y - .02, z + .04), (.24, y + .06, z - .02)], .05, hn if art != 'klassik' else wg, 'tail3', .05, 7, flat=.5); m.horn([(0, y, z + .1), (0, y + .05, z - .2), (0, y + .22, z - .5)], .13, hn if art != 'klassik' else wg, 'tail3', .004, 8, 'plain', m=-.7 if glanz and art == 'glut' else 0, flat=.35)
    beine(m, Y - .05, .56, .38, sk if not farben else farben[2], '#f0b838' if art == 'sonne' else '#f4ead8' if art not in ('glut',) else '#4a4048', dk if not farben else farben[3], Lc, .62 if kn else 1)
    hz = np.array((0, 2.72, 1.02)); K = 2.15 if jung else 1.46; sh = np.array((0, -.62, -.1)) if jung else 0; hb = {m.bi['head'], m.bi['jaw']}; up = lambda p: hz + (np.array(p) - hz) * K + sh
    if jung: jungform(m)
    for i, q in enumerate(m.pr):
        if q[5] in hb: q = list(q); q[1] = up(q[1]); q[2] = up(q[2]) if q[0] == 'c' else q[2] * K; q[3] = tuple(x * K for x in q[3]) if q[0] == 'c' else q[3]; m.pr[i] = tuple(q)
    for i, q in enumerate(m.ex):
        if q[3] in ('head', 'jaw'): q = list(q); q[0] = up(q[0]); m.ex[i] = tuple(q)
    m.build()

def jungform(m):
    """Hals stauchen, Flügel verkleinern, Schwanz kürzen; Kopfknochen mitnehmen"""
    Y = 1.3; y0 = Y + .45
    def f(p, b):
        p = np.array(p, float)
        if b == 'neck' and p[1] > y0: p = p + np.array((0, -.62, -.1)) * min(1, (p[1] - y0) / (2.7 - y0))
        elif b in ('wl', 'wr'): c = np.array((.34 if b == 'wl' else -.34, Y + .4, .2)); p = c + (p - c) * .62
        elif b.startswith('tail'): c = np.array((0, Y - .08, -.85)); p = c + (p - c) * np.array((1, .8, .72))
        return p
    N = {i: n for n, i in m.bi.items()}
    for i, q in enumerate(m.pr):
        n = N[q[5]]
        if n in ('neck', 'wl', 'wr', 'tail1', 'tail2', 'tail3'): q = list(q); q[1] = f(q[1], n); q[2] = f(q[2], n) if q[0] == 'c' else q[2]; m.pr[i] = tuple(q)
    for i, q in enumerate(m.ex):
        if q[3] in ('neck', 'wl', 'wr', 'tail1', 'tail2', 'tail3'): q = list(q); q[0] = np.array([f(p, q[3]) for p in q[0]]); m.ex[i] = tuple(q)
    for i, (n, p, v) in enumerate(m.bones):
        if n in ('head', 'jaw'): m.bones[i] = (n, p, np.array(v) + np.array((0, -.62, -.1)))
        elif n.startswith('tail'): m.bones[i] = (n, p, f(v, n))

@mon
def ur_glut(): """Sonnwiesen: Roter Urdrache mit dunklen Hörnern."""; urdrache('ur_glut', '#d0381e', '#8a2014', '#f4cf8c', '#6a4428', '#f09a3c', '#ffb82a')
@mon
def ur_wald(): """Bernsteinhain: Blattdrache, Kamm und Schwanz aus Laub."""; urdrache('ur_wald', '#5a9a2a', '#3a6a1a', '#e8dc8a', '#d8b04a', '#9ad040', '#e8802a', 'blatt')
@mon
def ur_eis(): """Wolkenzinnen: Frostdrache mit Kristallhörnern."""; urdrache('ur_eis', '#4a9ae0', '#2a64b0', '#d4f0ff', '#a8e8ff', '#8ad0ff', '#3af0ff', 'eis')
@mon
def ur_sonne(): """Menschenreich: weißer Sonnendrache mit Goldhörnern."""; urdrache('ur_sonne', '#f4eee4', '#c8b898', '#f0c860', '#f0b838', '#f4dca0', '#e8a020', 'sonne')
@mon
def ur_knochen(): """Tiefenblau: altes Gerippe mit leuchtendem Herzen."""; urdrache('ur_knochen', '#d8ceb0', '#8a7e62', '#d8ceb0', '#7a6e54', '#4a6a58', '#4affa0', 'knochen', '#4affa0')
@mon
def ur_werk(): """Uhrwerkstadt: Drache aus Stahl und Zahnrädern."""; urdrache('ur_werk', '#9aa8bc', '#5e6a80', '#c4d0e2', '#c8d4e4', '#5a6a88', '#4ad8ff', 'uhrwerk', '#4ad8ff')
@mon
def ur_prisma(): """Leeres Blatt: Regenbogendrache."""; urdrache('ur_prisma', '#8ad8f0', '#5a8ad8', '#fff2d8', '#ffffff', '#ffc0e8', '#ff5ab0', 'prisma', farben=['#8a7af0', '#5ab0f8', '#5ae0c0', '#a0e85a', '#ffe05a', '#ffa04a', '#ff6a8a', '#d06af0'])
@mon
def ur_nacht(): """Der letzte Hort: dunkelvioletter Nachtdrache mit Sternenadern."""; urdrache('ur_nacht', '#3c2a5e', '#241a3e', '#6a48a8', '#2a2438', '#7a30d0', '#e08aff', 'nacht', '#b070ff')
@mon
def ur_lava(): """Obsidiandrache mit Lavaadern, Prüfung im letzten Hort."""; urdrache('ur_lava', '#2e2a30', '#1c1a20', '#e8622a', '#3a3038', '#e05a1e', '#ffd03a', 'glut', '#ff5a0a')

# ---------- Gegner
def koloss(id, st, st2, gl, art):
    """Koloss aus Eisblöcken oder Schlacke: breite Schultern, schwere Fäuste, leuchtende Risse."""
    m = Mon(id, 'biped', .024, .05, rough=.008, grain=2); m.meta['size'] = 1.9; m.meta['uv'] = 2; eis = art == 'eis'; P = dict(L='plain', ro=.25 if eis else .8, m=0)
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .85, 0)); m.bone('head', 'body', (0, 1.5, .25)); m.bone('jaw', 'head', (0, 1.4, .42))
    m.box((0, 1.15, 0), (.48, .36, .34), .13, st, 'body', rot=(.15, 0, 0), **P); m.box((0, .7, 0), (.3, .18, .24), .08, st2, 'body', **P); m.box((0, 1.56, .34), (.24, .2, .21), .07, st, 'head', **P); m.box((0, 1.7, .48), (.26, .055, .1), .03, st2, 'head', rot=(.25, 0, 0), k=.015, **P); m.box((0, 1.38, .46), (.2, .075, .13), .03, st2, 'jaw', k=.015, **P); [m.horn([(g * .12, 1.44, .58), (g * .13, 1.55, .6)], .035, lerpc(st, '#ffffff', .5), 'jaw', .004, 5) for g in (1, -1)]
    for i in range(14): a = i * 2.39996; q = .2 + .28 * ((i * .618) % 1); m.box((S(a) * .4, 1.15 + Co(a) * .28, .12 + .16 * Co(i * 1.7)), (q * .42, q * .34, q * .4), .035, st if i % 2 else st2, 'body', rot=(i * .7, i * 1.3, i * .4), k=.015, **P)
    for i in range(9): a = i * 2.4; x, y = S(a) * .3, 1.12 + Co(a) * .22; m.horn([(x, y, .46), (x + .07, y + .06, .48), (x + .1, y + .15, .46)], .02, gl, 'body', .006, 5, m=-.95)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.ball((g * .11, 1.59, .55), .05, gl, 'head', m=-.95, n=8); m.bone('a' + s + '1', 'body', (g * .55, 1.4, 0)); m.bone('a' + s + '2', 'a' + s + '1', (g * .74, .92, .1)); m.box((g * .64, 1.42, 0), (.24, .21, .23), .08, st, 'a' + s + '1', rot=(0, 0, g * .3), **P); m.box((g * .74, 1.05, .05), (.15, .2, .15), .06, st2, 'a' + s + '1', **P)
        m.box((g * .8, .62, .16), (.24, .26, .25), .09, st, 'a' + s + '2', **P); [m.box((g * .8 + k * .13, .42, .3), (.06, .1, .09), .03, st2, 'a' + s + '2', **P) for k in (-1, 0, 1)]
        for i in range(4): m.horn([(g * .8 + .1 * S(i * 2), .5 + i * .09, .405), (g * .8 + .1 * S(i * 2) + .06, .55 + i * .09, .41), (g * .8 + .1 * S(i * 2) + .07, .62 + i * .09, .4)], .017, gl, 'a' + s + '2', .006, 5, m=-.95)
        m.bone('l' + s + '1', 'body', (g * .24, .6, 0)); m.bone('l' + s + '2', 'l' + s + '1', (g * .26, .3, 0)); m.box((g * .26, .42, 0), (.15, .17, .15), .05, st2, 'l' + s + '1', **P); m.box((g * .28, .13, .06), (.19, .13, .23), .05, st, 'l' + s + '2', **P)
        for i in range(4):
            c = (g * (.42 + .11 * i), 1.58 + .03 * S(i * 2), -.06 * i); d = (g * (.2 + .2 * i), 1, -.25)
            if eis: m.crystal(c, d, .42 - .05 * i, .085, '#c8f4ff', 'body' if i < 2 else 'a' + s + '1', m=-.25)
            else: m.horn([c, (c[0] + g * .03, c[1] + .17, c[2] - .03), (c[0] + g * .05, c[1] + .24, c[2] - .1)], .09, st2, 'body' if i < 2 else 'a' + s + '1', .03, 6, ro=.9)
    if not eis: [m.ball((S(i * 2.1) * .25, 1.52, -.05 + Co(i * 1.7) * .18), .09, gl, 'body', m=-.95, n=8) for i in range(5)]
    m.build()
@mon
def eiskoloss(): koloss('eiskoloss', '#8acaf0', '#5a9ad8', '#e0fcff', 'eis')
@mon
def schlacke(): koloss('schlacke', '#3a3238', '#26222a', '#ff8a2a', 'glut')

@mon
def schnapp():
    """Schnappmaul: fleischfressende Pflanze mit rosa Rachen."""
    m = Mon('schnapp', 'plant', .018, .05, rough=.002); m.meta['size'] = 1.4; m.meta['uv'] = 2; gr, gd, ro = '#5ab02e', '#35801e', '#e85a9a'; L = dict(L='leather', ro=.55)
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .1, 0)); m.bone('neck', 'body', (0, .35, -.1)); m.bone('head', 'neck', (0, 1.0, .05)); m.bone('jaw', 'head', (0, .98, .08))
    m.ell((0, .1, 0), (.3, .14, .3), gd, 'body', **L); P = [(0, .1, 0), (0, .45, -.2), (0, .8, -.18), (0, 1.02, .0)]
    for i in range(3): m.cap(P[i], P[i + 1], .12 - i * .012, .11 - i * .012, gr, 'neck' if i else 'body', **L)
    m.ell((0, 1.17, .28), (.36, .24, .46), gr, 'head', **L); m.ell((0, 1.05, .33), (.31, .16, .43), ro, 'head', cut=True, k=-.02); m.ell((0, .9, .26), (.33, .14, .42), gd, 'jaw', k=.01, **L); m.ell((0, .99, .3), (.27, .08, .36), ro, 'jaw', L='leather', ro=.3, k=.01)
    m.horn([(0, .98, .1), (0, 1.05, .42), (0, 1.0, .72), (.05, .9, .84)], .09, '#ff8ab8', 'jaw', .03, 8, ro=.25, flat=.45)
    for i in range(13): a = (i / 12 - .5) * 2.5; x, z = S(a) * .325, .28 + Co(a) * .42; m.horn([(x, 1.13, z), (x * .96, 1.0, z + .01)], .035, '#fffbe8', 'head', .003, 6); m.horn([(x * .92, .94, z - .03), (x * .9, 1.06, z - .02)], .03, '#fffbe8', 'jaw', .003, 6)
    for g in (1, -1): m.eye((g * .19, 1.37, .28), .075, '#ffc82a', 'head', (g * .45, .35, 1), slit=True); m.horn([(g * .1, 1.44, .36), (g * .2, 1.48, .3), (g * .29, 1.42, .2)], .04, gd, 'head', .01, 6, flat=.5)
    for i in range(7): a = i * .9; m.ell((S(a) * .2, 1.32 + .05 * Co(a * 2), .05 + Co(a) * .2), (.045, .03, .045), '#8ae04a', 'head', **L)
    for i in range(7):
        a = i / 7 * TAU + .3; b = m.bone('t%d' % i, 'body', (S(a) * .2, .12, Co(a) * .2)); m.horn([(S(a) * .15, .12, Co(a) * .15), (S(a) * .45, .42, Co(a) * .45), (S(a) * .8, .38, Co(a) * .8), (S(a) * 1.0, .12, Co(a) * 1.0)], .15, gr if i % 2 else gd, b, .006, 9, 'leather', flat=.22)
    m.build()

@mon
def dornigel():
    """Dornigel: runder Panzer mit violetten Stacheln, freundlich dreister Blick."""
    m = Mon('dornigel', 'quad', .016, .05, rough=.002); m.meta['size'] = .9; m.meta['uv'] = 2; be, sh, st = '#d8b07a', '#6a3a52', '#d84a8a'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .32, 0)); m.bone('neck', 'body', (0, .3, .25)); m.bone('head', 'neck', (0, .28, .34)); m.bone('jaw', 'head', (0, .22, .42)); m.ell((0, .38, -.03), (.34, .28, .38), sh, 'body', L='leather', ro=.5); m.ell((0, .24, .02), (.28, .14, .34), be, 'body', L='leather')
    m.ell((0, .3, .4), (.16, .14, .16), be, 'head', L='leather'); m.cap((0, .27, .48), (0, .25, .6), .09, .055, be, 'head', L='leather'); m.ball((0, .27, .65), .03, '#2a1a22', 'head', n=8); m.ell((0, .19, .5), (.07, .025, .08), '#b8885a', 'jaw', k=.01, L='leather')
    for g in (1, -1): m.eye((g * .085, .35, .5), .045, '#7a3a1a', 'head', (g * .4, .1, 1)); m.horn([(g * .04, .4, .53), (g * .1, .41, .5), (g * .15, .37, .45)], .022, sh, 'head', .008, 6, flat=.5); m.ell((g * .13, .38, .33), (.05, .06, .03), be, 'head', L='leather')
    for i in range(34):
        q = (i + .5) / 34; th = q * 1.45; a = i * 2.39996; n = (S(a) * S(th), Co(th), Co(a) * S(th)); c = (n[0] * .31, .38 + n[1] * .25, -.03 + n[2] * .35)
        if c[2] > .24: continue
        l = .24 + .05 * S(i); m.horn([c, (c[0] + n[0] * l * .5, c[1] + n[1] * l * .5 + .02, c[2] + n[2] * l * .5 - .03), (c[0] + n[0] * l, c[1] + n[1] * l + .01, c[2] + n[2] * l - .1)], .06, st if i % 3 else '#a8346a', 'body', .003, 7, ro=.3)
    legs(m, .26, .2, .2, be, .055, '#3a2a30', sp=.95); m.build()

@mon
def speier():
    """Wasserspeier: Fledermausteufel aus Schiefer mit glühenden Augen."""
    m = Mon('speier', 'fly', .016, .05, rough=.002); m.meta['size'] = 1; m.meta['uv'] = 2; sk, dk, wg = '#5a5068', '#3a3248', '#c85a4a'; y = .75; L = dict(L='leather', ro=.7)
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, y, 0)); m.bone('head', 'body', (0, y + .28, .1)); m.bone('jaw', 'head', (0, y + .2, .2)); m.bone('tail1', 'body', (0, y - .2, -.15))
    m.ell((0, y, 0), (.19, .24, .17), sk, 'body', **L); m.ell((0, y - .02, .09), (.13, .17, .1), '#8a7e98', 'body', **L); m.ell((0, y + .36, .1), (.18, .16, .17), sk, 'head', **L); m.cap((0, y + .32, .2), (0, y + .3, .31), .09, .06, sk, 'head', **L); m.ell((0, y + .22, .23), (.07, .03, .08), dk, 'jaw', k=.01, **L)
    m.horn([(0, y - .18, -.12), (0, y - .35, -.35), (0, y - .2, -.6), (0, y - .05, -.66)], .05, sk, 'tail1', .012, 8, 'leather'); m.horn([(0, y - .1, -.64), (0, y + .06, -.7)], .06, dk, 'tail1', .003, 5, flat=.4)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.ball((g * .075, y + .38, .245), .04, '#ffb02a', 'head', m=-.8, n=8); m.horn([(g * .03, y + .43, .27), (g * .09, y + .45, .25), (g * .15, y + .41, .18)], .025, dk, 'head', .008, 6, flat=.5); m.horn([(g * .1, y + .48, .08), (g * .17, y + .64, .04), (g * .13, y + .8, .1)], .045, '#2a2430', 'head', .003, 8, ridge=.08); m.horn([(g * .15, y + .36, .06), (g * .34, y + .46, -.02), (g * .42, y + .42, -.08)], .06, sk, 'head', .004, 7, 'leather', flat=.35); m.horn([(g * .04, y + .25, .3), (g * .045, y + .17, .31)], .014, '#ffffff', 'head', .002, 5)
        b = m.bone('w' + s, 'body', (g * .12, y + .14, -.08)); m.wing((g * .12, y + .14, -.1), [(g * .55, y + .62, -.16), (g * 1.05, y + .4, -.25), (g * 1.0, y - .02, -.3), (g * .6, y - .16, -.28), (g * .16, y - .12, -.14)], wg, b, dk, .2)
        b = m.bone('a' + s + '1', 'body', (g * .18, y + .1, .04)); m.cap((g * .17, y + .1, .04), (g * .27, y - .08, .12), .05, .04, sk, b, **L); m.cap((g * .27, y - .08, .12), (g * .2, y - .1, .28), .04, .035, sk, b, **L); [m.horn([(g * .2 + k * .03, y - .1, .29), (g * .2 + k * .04, y - .13, .36)], .016, '#2a2430', b, .003, 5) for k in (-1, 0, 1)]
        b = m.bone('l' + s + '1', 'body', (g * .1, y - .18, 0)); m.cap((g * .1, y - .18, 0), (g * .14, y - .36, .08), .065, .045, sk, b, **L); m.cap((g * .14, y - .36, .08), (g * .13, y - .5, .0), .042, .035, sk, b, **L); [m.horn([(g * .13 + k * .03, y - .5, .02), (g * .13 + k * .05, y - .56, .09)], .018, '#2a2430', b, .003, 5) for k in (-1, 0, 1)]
    m.build()

@mon
def panzerhorn():
    """Panzerhorn: schweres Wüstentier mit Hornplatten und Nasenhorn."""
    m = Mon('panzerhorn', 'quad', .022, .06, rough=.004); m.meta['size'] = 1.4; m.meta['uv'] = 1.8; sk, pl, hn = '#a87a4e', '#5a4258', '#f0dcb0'; Y = .62
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, Y, 0)); m.bone('neck', 'body', (0, Y, .5)); m.bone('head', 'neck', (0, Y - .03, .68)); m.bone('jaw', 'head', (0, Y - .16, .8)); m.bone('tail1', 'body', (0, Y, -.6)); m.bone('tail2', 'tail1', (0, Y - .15, -.95)); L = dict(L='scale', ro=.6)
    m.ell((0, Y, .2), (.42, .38, .45), sk, 'body', **L); m.ell((0, Y - .02, -.25), (.4, .36, .45), sk, 'body', **L); m.cap((0, Y, .45), (0, Y - .02, .7), .27, .22, sk, 'neck', **L); m.ell((0, Y - .02, .82), (.22, .2, .24), sk, 'head', **L); m.cap((0, Y - .06, .92), (0, Y - .12, 1.16), .16, .12, sk, 'head', **L); m.ell((0, Y - .22, 1.0), (.11, .04, .15), hn, 'jaw', k=.01, L='leather')
    m.horn([(0, Y + .0, 1.18), (0, Y + .16, 1.3), (0, Y + .42, 1.3)], .085, hn, 'head', .004, 9, ridge=.06); m.horn([(0, Y + .1, 1.0), (0, Y + .22, 1.04), (0, Y + .34, 1.02)], .055, hn, 'head', .004, 8)
    for i in range(5):
        z = .5 - i * .24; r = 1 - .1 * abs(i - 1.5); m.ell((0, Y + .17 * r, z), (.44 * r, .29 * r, .17), pl, 'body', L='plate', m=.35, ro=.45, k=.015)
        for x in (-.26, 0, .26): h = (.3 if x == 0 else .22) * r; c = (x, Y + (.42 if x == 0 else .34) * r, z); m.horn([c, (x * 1.15, c[1] + h * .6, z - .05), (x * 1.3, c[1] + h, z - .16)], .075, hn if x == 0 else '#c8a878', 'body', .004, 7, ridge=.05)
    for g in (1, -1): m.eye((g * .17, Y + .06, .95), .045, '#ff8a1a', 'head', (g * .7, .1, 1), slit=True); m.horn([(g * .1, Y + .13, 1.02), (g * .2, Y + .14, .94), (g * .25, Y + .1, .8)], .05, pl, 'head', .012, 6, flat=.5); m.horn([(g * .2, Y + .08, .7), (g * .34, Y + .16, .62), (g * .42, Y + .28, .6)], .06, hn, 'head', .004, 8)
    m.cap((0, Y, -.6), (0, Y - .15, -.95), .2, .12, sk, 'tail1', **L); m.cap((0, Y - .15, -.95), (0, Y - .2, -1.3), .12, .09, sk, 'tail2', **L); m.ell((0, Y - .2, -1.38), (.17, .14, .17), pl, 'tail2', L='plate', m=.35); [m.horn([(S(a) * .1, Y - .2 + Co(a) * .1, -1.4), (S(a) * .28, Y - .2 + Co(a) * .24, -1.44)], .045, hn, 'tail2', .004, 6) for a in (0, 1.25, 2.5, 3.75, 5)]
    legs(m, Y - .08, .42, .32, sk, .12, '#3a2a30', sp=.85); m.build()

@mon
def hornisse():
    """Goldhornisse: dicker Pelzkragen, Streifen, langer Stachel."""
    m = Mon('hornisse', 'fly', .014, .04, rough=.001); m.meta['size'] = .8; m.meta['uv'] = 2; ge, sw = '#ffb81e', '#2e2024'; y = .6
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, y, 0)); m.bone('head', 'body', (0, y + .04, .2)); m.bone('tail1', 'body', (0, y - .02, -.15)); m.ell((0, y, .05), (.18, .17, .18), ge, 'body', L='hair', ro=.9); m.ell((0, y + .03, .28), (.14, .14, .12), ge, 'head', L='leather', ro=.5)
    for i in range(5): t = i / 4; m.ell((0, y - .03 - t * .12, -.16 - i * .11), (.17 - .028 * i,) * 2 + (.075,), sw if i % 2 == 0 else ge, 'tail1', L='leather', ro=.4, k=.01)
    m.horn([(0, y - .16, -.62), (0, y - .24, -.76), (0, y - .36, -.84)], .035, '#e8e0f0', 'tail1', .002, 7, m=.6, ro=.2)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.ball((g * .1, y + .07, .33), (.06, .08, .055), '#8a1a1a', 'head', ro=.08, n=12); m.ball((g * .11, y + .1, .38), .014, '#ffffff', 'head', n=6); m.horn([(g * .05, y + .15, .32), (g * .1, y + .27, .4), (g * .16, y + .26, .5)], .014, sw, 'head', .01, 6); m.horn([(g * .05, y - .06, .37), (g * .08, y - .09, .44), (g * .02, y - .12, .47)], .024, sw, 'head', .004, 6)
        b = m.bone('w' + s, 'body', (g * .08, y + .14, 0)); m.wing((g * .07, y + .14, .02), [(g * .45, y + .5, .0), (g * .62, y + .36, -.16), (g * .5, y + .2, -.25)], '#e8f4ff', b, '#a08a70', .04); m.wing((g * .07, y + .13, -.05), [(g * .42, y + .24, -.26), (g * .34, y + .1, -.38)], '#d8e8f8', b, '#a08a70', .04)
        for k in range(3): z = .14 - k * .09; m.horn([(g * .12, y - .1, z), (g * .24, y - .16, z + .03), (g * .2, y - .34, z + .02 - k * .03)], .022, sw, 'body', .008, 6)
    m.build()

@mon
def glotzauge():
    """Glotzauge: schwebendes Auge mit Krallenarmen aus der Tiefe."""
    m = Mon('glotzauge', 'float', .016, .05, rough=.002); m.meta['size'] = .9; m.meta['uv'] = 2; m.meta['fly'] = .5; sk, dk = '#4a5a9a', '#2c3468'; y = .5
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, y, 0)); m.ell((0, y, 0), (.33, .32, .31), sk, 'body', L='leather', ro=.4); m.ball((0, y + .02, .13), .23, '#fff2d8', 'body', ro=.08, n=20); m.ball((0, y + .02, .2), .185, '#ff9a1e', 'body', ro=.06, n=18); m.ball((0, y + .02, .325), (.05, .1, .07), '#12080e', 'body', ro=.03, n=12); m.ball((.07, y + .11, .345), .028, '#ffffff', 'body', n=6)
    m.horn([(-.25, y + .1, .2), (-.14, y + .24, .29), (.14, y + .24, .29), (.25, y + .1, .2)], .06, dk, 'body', .05, 8, 'leather', flat=.6); m.horn([(-.22, y - .1, .22), (-.1, y - .2, .27), (.1, y - .2, .27), (.22, y - .1, .22)], .045, dk, 'body', .04, 8, 'leather', flat=.6)
    for i in range(9): a = (i / 8 - .5) * 3.4; m.horn([(S(a) * .26, y + .2 + Co(a) * .08, -.04), (S(a) * .36, y + .32 + Co(a) * .1, -.08), (S(a) * .42, y + .42 + Co(a) * .12, -.02)], .045, '#8af0ff' if i % 2 else dk, 'body', .004, 7, m=-.5 if i % 2 else 0)
    for i in range(6): a = i / 6 * TAU + .5; b = m.bone('t%d' % i, 'body', (S(a) * .2, y - .2, Co(a) * .2)); m.horn([(S(a) * .18, y - .18, Co(a) * .18), (S(a) * .38, y - .3, Co(a) * .38), (S(a) * .36, y - .52, Co(a) * .36), (S(a) * .22, y - .62, Co(a) * .22)], .06, sk, b, .006, 8, 'leather', ridge=.1)
    m.build()

@mon
def kutte():
    """Graue Kutte: leerer Umhang mit glimmenden Augen und Laternenstab."""
    m = Mon('kutte', 'float', .018, .05, rough=.003); m.meta['size'] = 1.3; m.meta['uv'] = 2; m.meta['fly'] = .25; c, d = '#6a6290', '#443e66'; L = dict(L='cloth', ro=.85)
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .7, 0)); m.bone('head', 'body', (0, 1.15, 0)); m.bone('tail1', 'body', (0, .45, -.05)); m.cap((0, .95, 0), (0, .5, -.02), .2, .3, c, 'body', **L); m.cap((0, 1.0, 0), (0, 1.02, 0), .27, .25, d, 'body', **L); m.ell((0, 1.24, 0), (.22, .25, .23), c, 'head', **L); m.horn([(0, 1.42, -.05), (0, 1.52, -.2), (0, 1.44, -.36)], .13, c, 'head', .01, 9, 'cloth'); m.ell((0, 1.2, .14), (.145, .18, .14), '#120c1e', 'head', cut=True, k=-.02); m.ell((0, 1.2, .06), (.15, .18, .1), '#0e0a18', 'head', k=.005, L='plain', ro=1)
    for i in range(9): a = i / 9 * TAU; m.horn([(S(a) * .24, .55, Co(a) * .24), (S(a) * .33, .3, Co(a) * .33 - .03), (S(a) * .26, .06 + .08 * (i % 2), Co(a) * .28 - .14)], .12, c if i % 2 else d, 'tail1', .006, 7, 'cloth', flat=.5)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.ball((g * .06, 1.23, .155), (.035, .022, .02), '#fff2a0', 'head', m=-.95, n=8); b = m.bone('a' + s + '1', 'body', (g * .24, 1.0, 0)); m.cap((g * .22, .98, 0), (g * .38, .8, .2), .1, .13, c, b, **L); m.horn([(g * .38, .78, .2), (g * .42, .55, .22), (g * .4, .42, .16)], .12, d, b, .01, 7, 'cloth', flat=.4); [m.horn([(g * .38 + k * .035, .8, .28), (g * .38 + k * .045, .78, .38), (g * .38 + k * .04, .7, .42)], .022, '#d8d0e8', b, .005, 5) for k in (-1, 0, 1)]
    m.cap((.38, .2, .36), (.38, 1.5, .34), .022, .022, '#4a3a34', 'al1', L='plain', k=0); ringe(m, (.38, 1.6, .34), (0, 0, 1), .11, .02, '#c8a85a', 'al1', m=.8); m.ball((.38, 1.6, .34), .06, '#c8a0ff', 'al1', m=-.95, n=10); m.build()

@mon
def lanzer():
    """Lanzenkobold: grüner Strolch mit Eisenhut und Speer."""
    m = Mon('lanzer', 'biped', .016, .045, rough=.002); m.meta['size'] = 1; m.meta['uv'] = 2; sk, ld, ei = '#7aa83a', '#7a4a2a', '#9aa4b4'; L = dict(L='plain', ro=.5)
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .5, 0)); m.bone('head', 'body', (0, .78, .04)); m.bone('jaw', 'head', (0, .74, .14)); m.ell((0, .55, 0), (.2, .22, .17), sk, 'body', **L); m.ell((0, .52, .02), (.215, .17, .185), ld, 'body', L='leather', k=.01); m.cap((-.2, .42, .02), (.2, .42, .02), .05, .05, '#4a2e1e', 'body', L='leather', k=.01); m.ball((0, .42, .2), .04, '#e0b04a', 'body', m=.8, n=8)
    m.ell((0, .9, .06), (.21, .17, .18), sk, 'head', **L); m.horn([(0, .9, .22), (0, .87, .34), (0, .82, .38)], .055, sk, 'head', .02, 8, 'plain'); m.ell((0, .79, .15), (.11, .035, .09), sk, 'jaw', k=.01, **L); m.ell((0, 1.0, .03), (.24, .13, .22), ei, 'head', L='plate', m=.7, ro=.35, k=.006); m.cap((0, 1.1, .03), (0, 1.15, .03), .05, .02, ei, 'head', L='plate', m=.7); ringe(m, (0, .95, .03), (0, 1, 0), .24, .03, '#6a7484', 'head', m=.8)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.eye((g * .085, .91, .2), .045, '#ffc82a', 'head', (g * .25, 0, 1), slit=True); m.horn([(g * .18, .9, .02), (g * .4, .99, -.06), (g * .55, .96, -.12)], .075, sk, 'head', .004, 8, 'plain', flat=.35); m.horn([(g * .05, .8, .22), (g * .055, .87, .24)], .015, '#fff8e0', 'jaw', .003, 5)
        m.bone('a' + s + '1', 'body', (g * .2, .68, 0)); m.bone('a' + s + '2', 'a' + s + '1', (g * .3, .5, .06)); m.cap((g * .2, .67, 0), (g * .31, .5, .05), .06, .05, sk, 'a' + s + '1', **L); m.cap((g * .31, .5, .05), (g * .32, .42, .24), .05, .045, sk, 'a' + s + '2', **L); m.ell((g * .32, .42, .28), (.06, .055, .06), sk, 'a' + s + '2', **L); m.ell((g * .21, .71, 0), (.1, .07, .1), ei, 'a' + s + '1', L='plate', m=.7, ro=.35, k=.01)
        m.bone('l' + s + '1', 'body', (g * .1, .36, 0)); m.bone('l' + s + '2', 'l' + s + '1', (g * .13, .2, .03)); m.cap((g * .1, .38, 0), (g * .14, .2, .03), .085, .06, ld, 'l' + s + '1', L='leather'); m.cap((g * .14, .2, .03), (g * .14, .06, 0), .055, .05, sk, 'l' + s + '2', **L); m.ell((g * .15, .045, .07), (.075, .05, .13), sk, 'l' + s + '2', **L)
    m.cap((-.32, .05, .3), (-.32, 1.35, .26), .022, .02, '#8a5a34', 'ar2', L='plain', k=0); m.crystal((-.32, 1.32, .26), (0, 1, 0), .3, .07, '#c8d0dc', 'ar2', m=.8, ro=.25, n=4); m.build()

# ---------- Jungdrachen: je Art drei Farben (Bogen: rot/gold/schwarz, blau/weiß/nachtblau, grün/creme/rosa, violett/schwarzrot/flieder)
JUNG = {
    'glut': ('klassik', [('#d8401e', '#8a2014', '#f4cf8c', '#6a4428', '#f09a3c', '#ffb82a'), ('#f0b830', '#b87a1a', '#fff0b8', '#8a5a28', '#ffd870', '#e85a1a'), ('#3a3a44', '#22222a', '#8a8a98', '#6a6a78', '#5a5a6a', '#ffc83a')]),
    'wald': ('blatt', [('#5a9a2a', '#3a6a1a', '#e8dc8a', '#d8b04a', '#9ad040', '#e8802a'), ('#f0e4c0', '#b8a070', '#fff8e0', '#b88a4a', '#8ab84a', '#6a9a2a'), ('#f4a0b8', '#c86a88', '#fff0e8', '#d8b04a', '#ffc8d8', '#5a9a3a')]),
    'eis': ('eis', [('#4a9ae0', '#2a64b0', '#d4f0ff', '#a8e8ff', '#8ad0ff', '#3af0ff'), ('#e8eef8', '#a8b4d0', '#ffffff', '#c8e8ff', '#d0e0f8', '#6a8af0'), ('#2a3a9a', '#1a2260', '#7a9af0', '#6ab0ff', '#4a6ae0', '#8ae0ff')]),
    'nacht': ('nacht', [('#4a3470', '#2c2048', '#7a58b8', '#2a2438', '#8a40e0', '#e08aff'), ('#2a2228', '#18141a', '#c82a2a', '#1e1a20', '#d83a2a', '#ffb03a'), ('#a890d8', '#7a62b0', '#e8dcff', '#6a5a98', '#c8b0ff', '#8a4ae0')]),
    'sonne': ('sonne', [('#f4eee4', '#c8b898', '#f0c860', '#f0b838', '#f4dca0', '#e8a020'), ('#ffb070', '#d87a3a', '#fff0d0', '#ffd23a', '#ffd8a0', '#c85a1a'), ('#8ad0e8', '#4a98b8', '#fff4c8', '#f0b838', '#c8f0ff', '#e8a020')]),
    'knochen': ('knochen', [('#d8ceb0', '#8a7e62', '#d8ceb0', '#7a6e54', '#4a6a58', '#4affa0'), ('#f4d0d8', '#a87a88', '#f4d0d8', '#8a5a6a', '#8a4a6a', '#ff7ab8'), ('#8a98b0', '#56607a', '#8a98b0', '#4a5268', '#3a4a7a', '#5ab8ff')]),
    'werk': ('uhrwerk', [('#9aa8bc', '#5e6a80', '#c4d0e2', '#c8d4e4', '#5a6a88', '#4ad8ff'), ('#d8a04a', '#8a5a24', '#f0d090', '#f0d8a0', '#a8702a', '#ff8a3a'), ('#c07a5a', '#7a4430', '#e0b098', '#d8c0b0', '#6a8a7a', '#8aff9a')]),
    'prisma': ('prisma', [('#8ad8f0', '#5a8ad8', '#fff2d8', '#ffffff', '#ffc0e8', '#ff5ab0'), ('#ffd0e8', '#d88ac0', '#fff2d8', '#ffffff', '#c0e8ff', '#5ab0ff'), ('#c8f0a0', '#7ab86a', '#fff2d8', '#ffffff', '#fff0a0', '#ff8a3a')]),
}
BUNT = [['#8a7af0', '#5ab0f8', '#5ae0c0', '#a0e85a', '#ffe05a', '#ffa04a', '#ff6a8a', '#d06af0'], ['#ffc8e0', '#ffb0d8', '#e8b0ff', '#c0b8ff', '#b0d8ff', '#b0f0f0', '#c8ffd8', '#fff0b0'], ['#3ac08a', '#6ad06a', '#b0e04a', '#ffe04a', '#ffc04a', '#ff9a4a', '#ff7a6a', '#e86aa0']]
GLANZ = dict(nacht=['#b070ff', '#ff5a3a', '#f0d8ff'], knochen=['#4affa0', '#ff7ab8', '#5ab8ff'], werk=['#4ad8ff', '#ff8a3a', '#8aff9a'])
def jungdrache(art, k): f, L = JUNG[art]; urdrache(f'jung_{art}{k}', *L[k], f, GLANZ.get(art, [None] * 3)[k], BUNT[k] if art == 'prisma' else None, jung=True)
for _a in JUNG:
    for _k in range(3 if _a in ('glut', 'wald', 'eis', 'nacht') else 1): REG[f'jung_{_a}{_k}'] = (lambda a=_a, k=_k: jungdrache(a, k))

if __name__ == '__main__':
    for n in (sys.argv[1:] or REG): REG[n]()
