#!/usr/bin/env python3
"""AERU – die elf Reisenden im Menschenreich nach RiCARDOs Bildbogen (Formen eigen aufgebaut). Aufruf: python3 tools/aeru/leute.py [namen …]  →  aeru/assets/mon/<id>.bin"""
import sys, math
import numpy as np
from drachen import Mon, V, S, Co, PI, TAU, lerp, lerpc, ringe, hand as handform
REG = {}
def mon(f): REG[f.__name__] = f; return f
U = .09; H = 1.4 + U

def figur(id, sk, hr, ey, hemd, hose, schuh, haar, extra=None, D=1.0, size=1.5, K=1.16, frau=False, aermel=None, arme=None, hand=None, bein='weit', sohle='#d8cdb8', senkel='#c8bda8', stiefel=False, strumpf=None, bauch=None, mund=None, bart=None, maske=None, auge=None, laecheln=.006, bein2=None, hueft=None, vox=.0135, ohr='rund', braue=0, griff=False):
    """Gemeinsamer Körper im Maß von Nadim. aermel = Farbe der Ärmel (None: nackte Arme), bein = weit | eng | kurz | keins"""
    m = Mon(id, 'biped', vox, .035, rough=.0012); m.weich = .004; m.meta['size'] = size; m.meta['uv'] = 2.4; Cl = dict(L='cloth', ro=.7); Sk = dict(L='plain', ro=.52)
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .68 + U, 0)); m.bone('head', 'body', (0, 1.2 + U, .01)); m.bone('jaw', 'head', (0, 1.27 + U, .1))
    br, ta, hu = (.158, .118, .162) if frau else (.2 * D, .172 * D, .172 * D)
    m.ell((0, 1.0 + U, 0), (br, .14, .125 * D), hemd, 'body', k=.03, **Cl); m.ell((0, .8 + U, 0), (ta, .14, (.084 if frau else .098) * D), bauch or hemd, 'body', k=.03, **(Cl if not bauch else Sk)); m.ell((0, .64 + U, 0), (hu, .085, .125 * D), hueft or hose, 'body', k=.03, **Cl); m.cap((-br * .62, 1.09 + U, -.01), (br * .62, 1.09 + U, -.01), .06, .06, hemd, 'body', k=.03, **Cl)
    if frau: [m.ell((g * .062, .985 + U, .085), (.066, .06, .056), hemd, 'body', k=.03, **Cl) for g in (1, -1)]
    m.cap((0, 1.1 + U, .0), (0, 1.25 + U, .01), .05 if frau else .06 * min(D, 1.15), .05 if frau else .06, sk, 'body', k=.02, **Sk); m.ell((0, 1.115 + U, .03), (.075, .035, .07), sk, 'body', k=.01, **Sk)
    # Kopf
    kw = .15 if frau else .157; m.ell((0, H, .02), (kw, .178, .156), sk, 'head', **Sk); m.ell((0, H - .1, .052), (.1 if frau else .12, .088 if frau else .1, .108), sk, 'head', k=.045, **Sk); m.cap((0, H + .03, .168), (0, H - .028, .186 if frau else .2), .011 if frau else .015, .015 if frau else .023, sk, 'head', k=.022, **Sk); m.ell((0, H - .1, .12), (.07, .05, .05), sk, 'jaw', k=.03, **Sk)
    for g in (1, -1): m.ell((g * .078, H - .045, .112), (.046, .036, .036), lerpc(sk, '#ff6a5a', .12), 'head', k=.05, **Sk)
    if not maske: [m.ball((g * .036, H - .1 + laecheln, .163 if frau else .17), .0062, mund or ('#a83848' if frau else '#98503e'), 'head', n=7) for g in (1, -1)]
    if not maske: m.horn([(-.036, H - .1 + laecheln, .163 if frau else .17), (-.016, H - .108, .172 if frau else .18), (.016, H - .108, .172 if frau else .18), (.036, H - .1 + laecheln, .163 if frau else .17)], .008 if frau else .0062, mund or ('#c84858' if frau else '#b8604e'), 'head', .0062, 7)
    er = auge or (.05 if frau else .041)
    for g, sd in ((1, 'l'), (-1, 'r')):
        m.ell((g * .066, H + .058, .143), (.046, .02, .036), sk, 'head', k=.01, **Sk); m.eye((g * .067, H + .022, .143), er, ey, 'head', (g * .2, .0, 1)); m.horn([(g * .026, H + .092 + braue, .17), (g * .068, H + .104, .163), (g * .116, H + .08, .134)], .0095 if frau else .015, hr, 'head', .005, 7, 'hair', flat=.6)
        if frau: m.horn([(g * .026, H + .05, .178), (g * .068, H + .07, .182), (g * .112, H + .045, .156), (g * .13, H + .055, .142)], .0085, '#1a1012', 'head', .004, 6)
        if ohr == 'rund': m.ell((g * (kw + .007), H, .0), (.024, .045, .03), sk, 'head', k=.012, **Sk)
        else: m.horn([(g * (kw - .015), H - .01, .01), (g * (kw + .05), H + .02, -.02), (g * (kw + .15), H + .075, -.07)], .042, sk, 'head', .004, 9, 'plain', flat=.5, ro=.5)
        # Arme
        a1, a2 = 'a' + sd + '1', 'a' + sd + '2'; sx = br * .98; A, B, Cc = V((g * sx, 1.06 + U, 0)), V((g * (sx + .085), .84 + U, .0)), V((g * (sx + .09), .645 + U, .05)); hg = not (griff and g < 0)
        if not hg: B, Cc = V((g * (sx + .095), .84 + U, .03)), V((g * (sx + .035), .7 + U, .21))
        B, Cc = np.array(B), np.array(Cc); m.arm = getattr(m, 'arm', {}); m.arm[sd] = lambda t, B=B, C=Cc: tuple(lerp(B, C, t)); m.ax = getattr(m, 'ax', {}); m.ax[sd] = tuple((Cc - B) / np.linalg.norm(Cc - B)); m.bone(a1, 'body', tuple(A)); m.bone(a2, a1, tuple(B)); ar = .047 if frau else .058 * D ** 1.25
        if arme: q = lerp(A, B, .45); m.cap(A, q, ar * 1.3, ar * 1.15, arme, a1, k=.012, **Cl)
        if aermel: m.cap(A, B, ar * 1.22, ar * 1.2, aermel, a1, k=.02, **Cl); m.cap(B, Cc, ar * 1.15, ar * 1.05, aermel, a2, k=.02, **Cl); ringe(m, lerp(B, Cc, .95), m.ax[sd], ar * .95, .012, lerpc(aermel, '#000000', .3), a2, ro=.7)
        else: m.cap(A, B, ar * 1.12, ar * .86, sk, a1, k=.02, **Sk); m.ell(lerp(A, B, .5), (ar * 1.12, ar * 1.5, ar * 1.12), sk, a1, k=.02, **Sk); m.cap(B, Cc, ar * .95, ar * .66, sk, a2, k=.02, **Sk)
        handform(m, (g * (sx + .03), .685 + U, .262) if not hg else tuple(Cc + np.array((0, -.035, .006))), g, a2, sk, .98 if frau else 1.14 * min(1.12, D ** .4), hand, not hg, 'hang' if hg else 'vor')
        # Beine
        b1, b2 = 'l' + sd + '1', 'l' + sd + '2'; lx = .088 if frau else .09 * D; m.bone(b1, 'body', (g * lx, .64, 0)); m.bone(b2, b1, (g * (lx + .012), .37, .02)); P0, P1, P2 = (g * lx, .64, 0), (g * (lx + .012), .38, .02), (g * (lx + .012), .12, 0)
        if bein == 'weit':
            d = D ** .6; m.cap(P0, P1, .1 * d, .088 * d, hose, b1, k=.02, **Cl); m.cap(P1, (P1[0], .19, 0), .086 * d, .078 * d, hose, b2, k=.02, **Cl); m.ell((P1[0], .17, 0), (.084 * d, .042, .084 * d), lerpc(hose, '#ffffff', .06), b2, k=.012, **Cl); m.ell((P1[0], .385, .03), (.088 * d, .03, .086 * d), lerpc(hose, '#ffffff', .06), b2, k=.014, **Cl)
            if bein2: m.box((g * (lx + .108 * d), .47, .01), (.024, .07, .058), .014, bein2, b1, rot=(0, 0, g * .08), k=.004, **Cl); m.box((g * (lx + .116 * d), .53, .01), (.026, .022, .064), .01, lerpc(bein2, '#ffffff', .08), b1, rot=(0, 0, g * .08), k=.002, **Cl)
        else:
            lc = strumpf[1] if strumpf else sk; kw2 = dict(L='plain', ro=.5)
            if bein == 'kurz': m.cap(P0, (P1[0], .42, .015), .098, .1, hose, b1, k=.015, **Cl)
            elif bein != 'keins': m.cap(P0, (P1[0], .54, .01), .082, .082, hose, b1, k=.015, **Cl)
            m.cap(P0, P1, .075, .056, sk, b1, k=.015, **kw2); m.cap(P1, P2, .055, .042, lc, b2, k=.015, **kw2)
            if strumpf:
                for i in range(8): y = .5 - i * .042; r = .078 - .012 * (i / 8); m.ell((P1[0], y, .02 * (1 - i / 9)), (r, .024, r), strumpf[i % len(strumpf)], b1 if y > .38 else b2, k=.001, **Cl)
        fx = g * (lx + .012)
        if stiefel:
            hh = .3 if stiefel == 'hoch' else .2; m.cap((fx, .1, -.005), (fx, hh, .0), .064, .07, schuh, b2, L='leather', ro=.5, k=.012); m.ell((fx, .06, .07), (.068, .052, .105), schuh, b2, L='leather', ro=.45, k=.02); m.box((fx, .024, .04), (.068, .022, .125), .02, sohle, b2, L='plain', k=.008); ringe(m, (fx, hh + .01, 0), (0, 1, 0), .068, .013, lerpc(schuh, '#ffffff', .14), b2, ro=.5)
        else: m.ell((fx, .09, .0), (.062, .06, .074), schuh, b2, L='leather', ro=.5, k=.012); m.ell((fx, .062, .08), (.066, .048, .1), schuh, b2, L='leather', ro=.5, k=.02); m.box((fx, .03, .04), (.067, .026, .126), .022, sohle, b2, L='plain', k=.01)
        for k in range(4): m.cap((fx - .03, .135 - k * .014, .066 + k * .024), (fx + .03, .135 - k * .014, .066 + k * .024), .007, .007, senkel, b2, L='plain', k=.002)
    haar(m)
    if extra: extra(m)
    hz = V((0, 1.2 + U, .01)); hb = {m.bi['head'], m.bi['jaw']}; up = lambda p: np.array(hz) + (np.array(p) - np.array(hz)) * K
    for i, q in enumerate(m.pr):
        if q[5] in hb: q = list(q); q[1] = up(q[1]); q[2] = up(q[2]) if q[0] == 'c' else q[2] * K; q[3] = tuple(x * K for x in q[3]) if q[0] == 'c' else (q[3][0], q[3][1] * K) if q[0] == 'b' else q[3]; m.pr[i] = tuple(q)
    for i, q in enumerate(m.ex):
        if q[3] in ('head', 'jaw'): q = list(q); q[0] = up(q[0]); m.ex[i] = tuple(q)
    m.build()

# ---------- Haare und Zubehör
def kappe(m, c, ry=.168): m.ell((0, H + .055, -.025), (.17, ry, .16), c, 'head', L='hair', ro=.85, k=.006)
def wuschel(m, c, c2, n=70, l=.1, r=.034, spitz=.5, vorn=.25):
    """Dichtes Strubbelhaar aus gebogenen Büscheln, oben länger, im Nacken kurz"""
    kappe(m, c)
    for i in range(n):
        u = (i + .5) / n; fy = 1 - u * 1.15; a = i * 2.39996; q = math.sqrt(max(0, 1 - fy * fy)); x, z = S(a) * q, Co(a) * q
        if z > .45 and fy < vorn: continue
        p = (x * .158, H + .06 + fy * .135, z * .15 - .015); L = l * (.75 + .5 * ((i * .618) % 1)); dy = spitz * max(0, fy); w = S(i * 2.7) * .5; m.horn([p, (p[0] + x * L * .5 + w * .02, p[1] + L * (.35 * dy + .12), p[2] + z * L * .5 + .012), (p[0] + x * L * .9 + w * .06, p[1] + L * (dy - .25), p[2] + z * L * .9 + .03)], r, c if i % 3 else c2, 'head', .004, 8, 'hair', ro=.5)
def pony(m, c, c2, n=9, tief=.06, seite=.3, r=.036):
    for i in range(n): t = i / (n - 1) - .5; a = t * 2.2; x, z = S(a), Co(a); m.horn([(x * .07 + seite * .08, H + .185, .03 + z * .02), (x * .15, H + .175, .03 + z * .12), (x * .168 - seite * .08, H + .12 - tief * (.6 + .5 * S(i * 2.3)), .03 + z * .145)], r, c if i % 2 else c2, 'head', .005, 9, 'hair', ro=.45)
def maehne(m, c, c2, lang=.4, n=26, welle=.03, r=.045, breit=1.2, glatt=False, ring=2.1):
    """Lange Mähne rund um Hinterkopf und Seiten, locker gewellt"""
    kappe(m, c)
    for lage in (0, 1):
        for i in range(n):
            a = PI + (i / (n - 1) - .5) * 2 * ring; x, z = S(a), Co(a); L = lang * (.85 + .25 * ((i * .618 + lage * .3) % 1)) * (1 - .25 * lage); rb = .15 + .025 * lage; f = lambda t: (x * rb * (1 + (breit - 1) * S(t * PI * .7)) + welle * S(t * 7 + i * 1.7) * t, H + .17 - .03 * lage - t * L, z * rb * (1 + (breit - 1) * S(t * PI * .7)) - .02 + welle * Co(t * 6 + i) * t * .7)
            m.horn([(x * .04, H + .185, z * .04 - .02)] + [f(t) for t in (.06, .25, .45, .65, .85, 1)], r, (c, c2, c)[(i + lage) % 3], 'head', .006, 14, 'hair', ro=.42, flat=.7)
def brille(m, gl='#8ad8f0', ra='#b8863a', y=.13, r=.047, band='#4a3020', vor=.0):
    """Schutzbrille auf der Stirn"""
    ringe(m, (0, H + y - .015, -.01 + vor * .4), (0, 1, .12), .178 + vor * .5, .014, band, 'head', ro=.7)
    for g in (1, -1): c = (g * .058, H + y + .02, .172 + vor); ringe(m, c, (g * .25, .25, 1), r, .014, ra, 'head', m=.8, ro=.28); m.ell((c[0], c[1], c[2] - .012), (r * .95, r * .95, .016), gl, 'head', L='plain', m=.3, ro=.08, k=.002)
def guertel(m, c='#5a3a22', s='#d8a848', r=.17, y=.7, rz=.128, t=.024):
    m.ell((0, y + U, 0), (r, t, rz), c, 'body', L='leather', ro=.5, k=.004); m.box((0, y + U, rz + .004), (.03, .026, .008), .006, s, 'body', L='plain', m=.85, ro=.25, k=0)
def tasche(m, g, y, z, c, s=1, b='body', x=.19): m.box((g * x, y, z), (.035 * s, .055 * s, .05 * s), .014, c, b, L='leather', ro=.5, k=.004); m.box((g * (x + .006), y + .03 * s, z), (.036 * s, .02 * s, .054 * s), .01, lerpc(c, '#000000', .25), b, L='leather', ro=.5, k=.002)
def dread(m, P, c, r=.019, perlen=(), b='head'):
    m.horn(P, r, c, b, r * .6, 12, 'hair', ro=.7, ridge=.25)
    for t, pc in perlen: i = t * (len(P) - 1); j = min(int(i), len(P) - 2); p = lerp(P[j], P[j + 1], i - j); m.ball(tuple(p), r * 1.35, pc, b, m=.5, ro=.3, n=7)
def weste(m, c, k2, D=1.0, offen=.07, y0=.6, y1=1.12, tiefe=.13, kragen=True):
    for g in (1, -1):
        m.ell((g * .115 * D, .87 + U, .03), (.1 * D, .25, tiefe * D), c, 'body', L='leather', ro=.6, k=.01); m.horn([(g * offen, y1 + U, .1), (g * (offen + .01), .95 + U, tiefe * D + .045), (g * (offen + .012), .75 + U, tiefe * D + .04), (g * (offen + .012), y0 + U + .03, tiefe * D + .015)], .011, k2, 'body', .011, 6, 'plain', m=.5, ro=.35)
        if kragen: m.horn([(g * .03, 1.15 + U, -.1), (g * .1, 1.17 + U, -.03), (g * .09, 1.1 + U, .1)], .032, c, 'body', .018, 8, 'leather', flat=.5)
    m.ell((0, .87 + U, -.05), (.17 * D, .25, .09 * D), c, 'body', L='leather', ro=.6, k=.02)

@mon
def levin():
    """Levin, Klangsammler: blonder Wuschelkopf, Kopfhörer, Tattoos am Arm."""
    def ex(m):
        weste(m, '#26272e', '#e8b020', offen=.085); m.ell((0, 1.1 + U, -.14), (.12, .085, .06), '#e8b020', 'body', L='cloth', k=.02)
        for g in (1, -1): m.ell((g * .135, 1.135 + U, .055), (.03, .055, .05), '#1e1f26', 'body', L='plain', ro=.3, k=.004); m.ell((g * .15, 1.135 + U, .06), (.02, .035, .032), '#e8b020', 'body', L='plain', ro=.3, k=.002)
        ringe(m, (0, 1.14 + U, -.01), (0, 1, .15), .125, .016, '#1e1f26', 'body', ro=.3)
        for i in range(7): t = i / 6; m.horn([(.205 + .09 * t, 1.04 + U - .2 * t, .062 + .01 * S(i)), (.235 + .09 * t, 1.01 + U - .2 * t, .05), (.225 + .085 * t, .99 + U - .2 * t, .066)], .006, '#3a4a5a', 'al1', .003, 5)
        m.cap((-.16, .68 + U, .06), (-.185, .38 + U, .09), .012, .012, '#e8b020', 'body', L='cloth', k=0); m.cap((-.15, .68 + U, .08), (-.16, .46 + U, .11), .012, .012, '#e8b020', 'body', L='cloth', k=0)
    figur('levin', '#f0b88e', '#d8a04a', '#4a7ab0', '#d8d0c4', '#33343c', '#33343c', lambda m: (wuschel(m, '#d8a04a', '#f4cc78', 85, .11, .036, .6), pony(m, '#d8a04a', '#f4cc78', 9, .04, .5)), ex, bein2='#3e4048', sohle='#f0ece0', senkel='#f0ece0', laecheln=.012)
@mon
def roxa():
    """Roxa, Rockröhre der Lampengassen: pinke Mähne, Schutzbrille, Sternenshirt, Nietengürtel."""
    def ex(m):
        brille(m, '#c8c0d8', '#4a4452', .145, .043, '#2a2630', .03); m.ell((0, 1.15 + U, .005), (.058, .016, .06), '#1a1820', 'body', L='leather', k=.002)
        m.crystal((0, 1.0 + U, .14), (0, 0, 1), .018, .045, '#ff3a8a', 'body', m=-.3, n=5); guertel(m, '#1e1c24', '#d0d4e0', .17)
        for i in range(9): a = -1.2 + i * .3; m.ball((S(a) * .172, .7 + U, Co(a) * .13), .011, '#d0d4e0', 'body', m=.9, ro=.2, n=6)
        for k in range(2): m.horn([(.1, .68 + U, .125), (.16, .6 + U - .03 * k, .12), (.185, .6 + U - .02 * k, .05), (.165, .69 + U, -.02)], .007, '#c8ccd8', 'body', .007, 10, m=.9, ro=.2)
        for g in (1, -1): m.ell((g * .1, .42, .088), (.05, .012, .02), '#f0b090', 'l' + ('l' if g > 0 else 'r') + '1', L='plain', k=.002); m.horn([(g * .163, H - .05, .01), (g * .17, H - .1, .01), (g * .165, H - .14, .01)], .012, '#e0c040', 'head', .004, 6, m=.9, ro=.2)
        for i in range(5): ringe(m, (-.18 - .07 * i / 4, 1.0 + U - .15 * i / 4, .01), (-.35, -.9, .1), .05, .004, '#1a1820', 'ar1')
    figur('roxa', '#f4b898', '#c8286a', '#3a9a7a', '#201e26', '#2c2a34', '#1e1c24', lambda m: (maehne(m, '#c02a6c', '#f0529a', .42, 24, .045, .046, 1.35, ring=2.0), pony(m, '#c02a6c', '#f0529a', 9, .05, .6)), ex, frau=True, bauch='#f4b898', bein2='#3a3844', hand='#1e1c24', stiefel=True, senkel='#ff3a9a', sohle='#16141a', laecheln=.014)
@mon
def malik():
    """Malik, Sternenstudent: Brille, hochgebundene Rastalocken, violette Collegejacke."""
    def haar(m):
        kappe(m, '#1e1412')
        for i in range(52):
            a = i * 2.39996; u = (i + .5) / 52; q = math.sqrt(u); x, z = S(a) * q, Co(a) * q; s = .6 + .5 * ((i * .618) % 1); p = (x * .15, H + .2 - u * .075, z * .145 - .012); dread(m, [p, (p[0] + x * .04, p[1] + .09 * s, p[2] + z * .03 - .01), (p[0] + x * .1, p[1] + .16 * s, p[2] + z * .07 - .02), (p[0] + x * .17, p[1] + .15 * s, p[2] + z * .11 - .03)], '#2a1c16' if i % 3 else '#4a3020', .021)
    def ex(m):
        for g in (1, -1): m.ell((g * .125, .9 + U, .03), (.088, .24, .125), '#6a42b8', 'body', L='cloth', ro=.7, k=.01); m.horn([(g * .06, 1.1 + U, .11), (g * .075, .92 + U, .162), (g * .075, .7 + U, .15)], .012, '#f0ecf8', 'body', .012, 6, 'cloth'); m.horn([(g * .13, 1.13 + U, -.06), (g * .125, 1.1 + U, .1), (g * .13, .92 + U, .14), (g * .17, .8 + U, .06)], .018, '#2a2830', 'body', .018, 9, 'leather', flat=.5)
        m.ell((0, .9 + U, -.05), (.17, .24, .09), '#6a42b8', 'body', L='cloth', k=.02); m.ell((0, .66 + U, 0), (.19, .03, .14), '#e8e4f0', 'body', L='cloth', k=.006); m.box((0, .92 + U, -.19), (.12, .17, .06), .05, '#2e2c36', 'body', L='cloth', k=.006); m.box((0, .86 + U, -.25), (.08, .07, .02), .018, '#3c3a46', 'body', L='cloth', k=.004)
        for g in (1, -1): ringe(m, (g * .068, H + .02, .196), (g * .12, 0, 1), .05, .0075, '#1c1a20', 'head', ro=.3); m.cap((g * .116, H + .025, .182), (g * .16, H + .02, .02), .006, .006, '#1c1a20', 'head', L='plain', k=0)
        m.cap((-.018, H + .025, .206), (.018, H + .025, .206), .006, .006, '#1c1a20', 'head', L='plain', k=0)
    figur('malik', '#7a4a2e', '#1e1412', '#3a2012', '#f0ecf4', '#33343c', '#7a52c8', haar, ex, aermel='#e4e0ec', bein2='#3e4048', sohle='#f4f0fa', senkel='#f4f0fa', laecheln=.014, mund='#8a4a3e')
@mon
def yumi():
    """Yumi, Spieleerfinderin: schwarze Zöpfe, Katzenohr-Kopfhörer, riesiger violetter Kapuzenpulli, Ringelstrümpfe."""
    def haar(m):
        kappe(m, '#221a34'); pony(m, '#221a34', '#3c2c60', 11, .085, 0, .034)
        for i in range(9): a = PI + (i / 8 - .5) * 2.6; x, z = S(a), Co(a); m.horn([(x * .08, H + .2, z * .08 - .02), (x * .165, H + .08, z * .15 - .02), (x * .17, H - .08, z * .15 - .02), (x * .15, H - .15, z * .14)], .045, '#221a34' if i % 2 else '#3c2c60', 'head', .012, 9, 'hair', ro=.4)
        for g in (1, -1):
            for i in range(8): a = i * .8; m.horn([(g * .17 + .045 * S(a), H + .2 + .045 * Co(a), -.05), (g * .17 + .05 * S(a + .9), H + .2 + .05 * Co(a + .9), -.02), (g * .17 + .04 * S(a + 1.8), H + .2 + .04 * Co(a + 1.8), -.05)], .026, '#221a34' if i % 2 else '#4a3478', 'head', .012, 6, 'hair', ro=.4)
            m.ball((g * .17, H + .2, -.05), .048, '#2c2044', 'head', L='hair', n=9)
            for i in range(4): m.horn([(g * .17, H + .16, -.07), (g * (.23 + .01 * i), H - .0, -.09 + .02 * i), (g * (.22 + .015 * i), H - .2, -.07 + .02 * i), (g * (.25 - .01 * i), H - .42 - .03 * i, -.03 + .02 * i)], .03, '#221a34' if i % 2 else '#5a3a9a', 'head', .005, 11, 'hair', ro=.4)
    def ex(m):
        m.horn([(-.18, H + .0, .0), (-.16, H + .17, .01), (0, H + .245, .01), (.16, H + .17, .01), (.18, H, .0)], .016, '#3a3050', 'head', .016, 14, 'plain', ro=.3)
        for g in (1, -1):
            m.ell((g * .182, H - .005, .01), (.032, .06, .055), '#3a3050', 'head', L='plain', ro=.3, k=.004); ringe(m, (g * .212, H - .005, .01), (1, 0, 0), .036, .009, '#e05aff', 'head', m=-.9); m.ball((g * .205, H - .005, .01), .022, '#b88af0', 'head', m=-.4, n=8)
            m.horn([(g * .105, H + .22, .01), (g * .13, H + .3, .0), (g * .14, H + .36, -.005)], .052, '#3a3050', 'head', .004, 8, 'plain', flat=.45, ro=.3); m.horn([(g * .107, H + .235, .026), (g * .128, H + .29, .018), (g * .136, H + .33, .01)], .03, '#ff6af0', 'head', .004, 7, m=-.85, flat=.3)
        m.ell((0, .74 + U, 0), (.185, .15, .145), '#6a48a8', 'body', L='cloth', ro=.85, k=.02); m.ell((0, .6 + U, 0), (.19, .035, .15), '#543688', 'body', L='cloth', k=.006); m.ell((0, 1.1 + U, -.13), (.13, .085, .075), '#5a3c94', 'body', L='cloth', k=.02); ringe(m, (0, 1.12 + U, .0), (0, 1, .25), .1, .03, '#5a3c94', 'body', ro=.85)
        # eigenes Bildchen auf dem Pulli: freundliches Katzengesicht aus Kästchen
        for x, y in [(-3, 3), (3, 3), (-3, 2), (-2, 2), (2, 2), (3, 2), (-3, 1), (3, 1), (-3, 0), (3, 0), (-3, -1), (3, -1), (-2, -2), (-1, -2), (0, -2), (1, -2), (2, -2), (-1, 1.0), (0, 1), (1, 1)]: m.ball((x * .019, .865 + U + y * .019, .158 - abs(x) * .004), .0125, '#ff9af0', 'body', m=-.3, n=5)
        for x in (-1.2, 1.2): m.ball((x * .019, .863 + U, .156), .013, '#f8e0ff', 'body', m=-.4, n=6)
        for g in (1, -1): m.horn([(g * .035, 1.09 + U, .12), (g * .04, 1.02 + U, .165), (g * .042, .955 + U, .168)], .007, '#f0e0ff', 'body', .007, 6)
    figur('yumi', '#f8c8ac', '#221a34', '#7a4ae0', '#6a48a8', '#2a2438', '#221e2c', haar, ex, frau=True, aermel='#6a48a8', bein='eng', strumpf=['#c89af0', '#4a3478'], stiefel=True, senkel='#a06ae8', sohle='#16141c', K=1.26, size=1.38, auge=.056, laecheln=.014)
@mon
def dario():
    """Dario, Karawanenführer: stark wie ein Ochse, Lederweste, Dreitagebart."""
    def ex(m):
        weste(m, '#3a2c26', '#a8814a', 1.2, .09, .68); guertel(m, '#5a3c26', '#c8a050', .215, .69, .158, .03); m.horn([(.2, .71 + U, .05), (.06, .62 + U, .165), (-.12, .54 + U, .165), (-.22, .55 + U, .03)], .02, '#6a462c', 'body', .02, 9, 'leather', flat=.5); m.horn([(-.2, .71 + U, -.05), (0, .63 + U, -.165), (.18, .6 + U, -.1)], .02, '#6a462c', 'body', .02, 8, 'leather', flat=.5); tasche(m, -1, .58 + U, .06, '#5a3c26', 1.1, x=.225)
        m.ell((0, H - .14, .07), (.123, .07, .105), lerpc('#d8986c', '#2a1a14', .45), 'jaw', L='plain', ro=.8, k=.004)
        for g in (1, -1): sd = 'l' if g > 0 else 'r'; m.cap(m.arm[sd](.5), m.arm[sd](.92), .066, .056, '#3a2c26', 'a' + sd + '2', L='leather', ro=.5, k=.003)
        m.horn([(-.05, 1.12 + U, .09), (0, 1.02 + U, .165), (.05, 1.12 + U, .09)], .005, '#4a3020', 'body', .005, 8); m.crystal((0, 1.015 + U, .172), (0, -1, .2), .04, .012, '#f0e0c0', 'body', n=5)
    figur('dario', '#d8986c', '#1e1512', '#5a3a1e', '#4a3c34', '#302c30', '#2e2826', lambda m: (wuschel(m, '#1e1512', '#3a2a22', 80, .1, .035, .55), pony(m, '#1e1512', '#3a2a22', 7, .0, .5, .034)), ex, D=1.26, size=1.68, K=1.1, hand='#2e2624', stiefel=True, sohle='#1a1614', senkel='#6a5a4a', laecheln=.016)
@mon
def fenja():
    """Fenja, Bogenschützin aus den Nordwäldern: rote Flechtfrisur, grünes Waldkleid, Köcher."""
    def ex(m):
        for i in range(10): a = i / 10 * TAU + .3; x, z = S(a), Co(a); L = .34 if i % 2 else .25; m.horn([(x * .13, .74 + U, z * .1), (x * .185, .6 + U, z * .15), (x * .215, .74 + U - L, z * .18)], .075, '#5a7a2e' if i % 2 else '#456222', 'body', .012, 8, 'cloth', flat=.35)
        guertel(m, '#6a4426', '#d8a848', .142, .76, .118); m.ell((0, .9 + U, .01), (.135, .07, .125), '#5a3c22', 'body', L='leather', k=.008)
        for k in range(3): m.horn([(-.03, .855 + U + k * .035, .142), (0, .862 + U + k * .035, .15), (.03, .87 + U + k * .035, .142)], .006, '#e8c890', 'body', .006, 5)
        m.horn([(0, 1.12 + U, -.1), (.02, .9 + U, -.19), (.0, .6 + U, -.21), (-.02, .32 + U, -.17)], .15, '#3a5a22', 'body', .1, 9, 'cloth', flat=.25); ringe(m, (0, 1.11 + U, .0), (0, 1, .1), .135, .034, '#4a6a28', 'body', ro=.85); m.ball((.07, 1.1 + U, .125), .02, '#e0b040', 'body', m=.85, ro=.2, n=8)
        m.cap((-.06, .88 + U, -.25), (-.15, 1.2 + U, -.2), .05, .06, '#6a4426', 'body', L='leather', k=.004)
        for i in range(5): a = i * 1.26; p = (-.155 + .028 * S(a), 1.24 + U, -.195 + .028 * Co(a)); m.cap(p, (p[0] - .03, p[1] + .1, p[2] + .01), .005, .005, '#d8b078', 'body', L='plain', k=0); m.horn([(p[0] - .02, p[1] + .05, p[2]), (p[0] - .034, p[1] + .12, p[2] + .01)], .016, ('#e84a3a', '#f4e8d0', '#e8b030')[i % 3], 'body', .01, 4, flat=.25)
        for g in (1, -1): sd = 'l' if g > 0 else 'r'; m.cap(m.arm[sd](.3), m.arm[sd](.9), .05, .042, '#5a3c22', 'a' + sd + '2', L='leather', k=.002)
        m.ell((-.1, .47, .012), (.068, .014, .066), '#5a3c22', 'lr1', L='leather', k=.002)
        for i in range(5): m.horn([(-.06 + i * .05, H + .2 - .008 * i, .09), (-.045 + i * .05, H + .225 - .01 * i, .1), (-.03 + i * .05, H + .21 - .012 * i, .1)], .013, '#7ab03a' if i % 2 else '#e8c040', 'head', .003, 5, flat=.4)
        for i in range(8): m.ball((.17 + .015 * S(i), H - .1 - i * .05, .06 + .02 * S(i * .7)), .037 - i * .0025, '#c8481c' if i % 2 else '#f07a34', 'head', L='hair', ro=.45, n=8)
    figur('fenja', '#f8c4a0', '#b8401a', '#4aa03a', '#5a7a2e', '#456222', '#5a3c22', lambda m: (maehne(m, '#c8481c', '#f07a34', .34, 22, .035, .042, 1.28, ring=1.95), pony(m, '#c8481c', '#f07a34', 9, .05, -.5)), ex, frau=True, bein='eng', stiefel='hoch', sohle='#3a2818', senkel='#d8b078', size=1.5, laecheln=.01)
@mon
def elarion():
    """Elarion, Sternenmagier aus dem hohen Norden: spitze Ohren, Silberhaar, blaue Goldrobe, Kristallstab."""
    def ex(m):
        for i in range(14): a = i / 14 * TAU; x, z = S(a), Co(a); m.cap((x * .12, .8 + U, z * .09), (x * .215, .13, z * .18), .05, .062, '#2a4aa0' if i % 2 else '#223c88', 'body', L='cloth', ro=.7, k=.02)
        for i in range(20): a = i / 20 * TAU; m.ell((S(a) * .265, .1, Co(a) * .23), (.046, .022, .04), '#e0b048', 'body', L='plain', m=.6, ro=.35, k=.006)
        for g in (1, -1):
            m.horn([(g * .05, 1.13 + U, .09), (g * .07, .95 + U, .14), (g * .06, .7 + U, .15), (g * .1, .4, .2), (g * .12, .14, .24)], .016, '#e0b048', 'body', .016, 14, m=.7, ro=.3); sd = 'l' if g > 0 else 'r'; m.ell((g * .175, 1.09 + U, 0), (.085, .05, .095), '#2e50ac', 'a' + sd + '1', L='cloth', k=.01); ringe(m, (g * .19, 1.06 + U, 0), (g * .8, .6, 0), .09, .012, '#e0b048', 'a' + sd + '1', m=.7, ro=.3)
            m.cap(m.arm[sd](.2), m.arm[sd](.85), .068, .1, '#2a4aa0', 'a' + sd + '2', L='cloth', k=.01); ringe(m, m.arm[sd](1.12), m.ax[sd], .096, .011, '#e0b048', 'a' + sd + '2', m=.7, ro=.3)
        ringe(m, (0, 1.13 + U, -.01), (0, 1, .2), .12, .03, '#2e50ac', 'body', ro=.7); m.crystal((0, 1.08 + U, .14), (0, 1, .2), .035, .026, '#4ac8ff', 'body', m=-.6, n=6); guertel(m, '#223c88', '#e0b048', .16, .74, .125)
        m.cap((-.225, .02, .3), (-.25, 1.55, .3), .016, .018, '#7a5a3a', 'ar2', L='plain', ro=.5, k=0); [m.horn([(-.25, 1.55, .3), (-.25 + S(a) * .09, 1.66, .3 + Co(a) * .05), (-.25 + S(a) * .07, 1.8, .3 + Co(a) * .04), (-.25 + S(a) * .02, 1.84, .3)], .02, '#e0b048', 'ar2', .005, 9, m=.85, ro=.25) for a in (0, TAU / 3, -TAU / 3)]; m.crystal((-.25, 1.72, .3), (0, 1, 0), .11, .05, '#5ad8ff', 'ar2', m=-.9, n=6)
    figur('elarion', '#f0d4c0', '#b8bcd0', '#4a90d8', '#2a4aa0', '#223c88', '#223c88', lambda m: maehne(m, '#c8ccdc', '#f0f2fa', .52, 22, .008, .042, 1.05, ring=1.95), ex, aermel='#2a4aa0', stiefel='hoch', sohle='#1a2448', senkel='#e0b048', ohr='spitz', griff=True, size=1.66, K=1.1, laecheln=.002)
@mon
def balduin():
    """Balduin, Zwergenschmied: weißer Rauschebart, Ledermantel, Schutzbrille auf der Kappe."""
    def ex(m):
        m.ell((0, H + .1, -.02), (.18, .13, .17), '#6a4426', 'head', L='leather', ro=.5, k=.006); brille(m, '#e8c878', '#a87a34', .1, .05)
        for g in (1, -1): m.ell((g * .165, H - .01, .0), (.02, .07, .05), '#6a4426', 'head', L='leather', k=.006)
        for i in range(34):
            a = (i % 9 / 8 - .5) * 2.5; l = i // 9; x, z = S(a), Co(a); y = H - .07 - l * .05; L = .13 + .05 * (1 - abs(a) / 1.3); m.horn([(x * .13, y, .03 + z * .13), (x * .17, y - L * .5, .04 + z * .165), (x * .12 + .02 * S(i), y - L, .05 + z * .15)], .046, '#f0ece4' if i % 3 else '#d0ccc8', 'jaw', .006, 9, 'hair', ro=.6)
        for g in (1, -1): m.horn([(0, H - .065, .2), (g * .06, H - .085, .205), (g * .13, H - .12, .16), (g * .17, H - .09, .12)], .034, '#fffaf2', 'head', .005, 10, 'hair', ro=.6); m.horn([(g * .02, H + .075, .18), (g * .07, H + .1, .175), (g * .14, H + .07, .14)], .026, '#f0ece4', 'head', .006, 7, 'hair')
        m.ell((0, .62 + U, 0), (.26, .2, .2), '#5a3a22', 'body', L='leather', ro=.6, k=.02); m.ell((0, .44 + U, 0), (.27, .035, .21), '#7a5230', 'body', L='leather', k=.006); guertel(m, '#3a2616', '#e0b048', .272, .74, .21, .034)
        for g in (1, -1): tasche(m, g, .62 + U, .14, '#7a5230', 1.25, x=.21); m.ell((g * .24, 1.08 + U, 0), (.1, .07, .11), '#6a4426', 'a' + ('l' if g > 0 else 'r') + '1', L='leather', k=.01)
        for k in range(3): m.ball((.0, .98 + U - k * .07, .2), .012, '#e0b048', 'body', m=.85, ro=.25, n=6)
        m.cap((-.325, .5 + U, .31), (-.325, 1.0 + U, .33), .018, .018, '#8a5a34', 'ar2', L='plain', k=0); m.box((-.325, 1.03 + U, .33), (.1, .045, .045), .01, '#9aa4b4', 'ar2', L='plain', m=.85, ro=.3, k=0)
    figur('balduin', '#e8a888', '#f0ece4', '#4a6a90', '#6a4426', '#4a3626', '#4a3020', lambda m: None, ex, D=1.5, size=1.22, K=1.34, aermel='#8a6a4a', hand='#4a3020', stiefel=True, sohle='#2a1c12', senkel='#c89a50', griff=True, maske=1)
@mon
def amara():
    """Amara, Tänzerin und Goldhändlerin: lange Rastazöpfe mit Goldperlen, Sandfarben, Schmuck."""
    def haar(m):
        kappe(m, '#1e1412')
        for i in range(46):
            a = PI + ((i % 23) / 22 - .5) * 4.1; l = i // 23; x, z = S(a), Co(a); L = .5 * (.8 + .3 * ((i * .618) % 1)); w = S(i * 1.9) * .02; P = [(x * .04, H + .2, z * .04 - .01), (x * .15, H + .15, z * .14 - .02), (x * (.19 + .03 * l), H + .02, z * (.17 + .03 * l) - .02), (x * (.2 + .03 * l) + w, H + .1 - L * .6, z * (.18 + .02 * l) - .03), (x * (.19 + .03 * l) + w * 2, H + .1 - L, z * .17 - .02)]
            dread(m, P, '#2a1c16' if i % 4 else '#4e3424', .018, [(.62, '#e8b840'), (.9, ('#e8b840', '#3ab0a8', '#d8603a')[i % 3])] if i % 2 else [(.78, '#e8b840')])
        for i in range(7): t = i / 6 - .5; dread(m, [(t * .1, H + .215, .05), (t * .22, H + .19, .125), (t * .32 + .02, H + .12, .15), (t * .36 + .03, H + .03, .12)], '#2a1c16', .016, [(.95, '#e8b840')]) if abs(t) > .2 else None
    def ex(m):
        for i in range(9): a = i / 9 * TAU + .2; x, z = S(a), Co(a); L = .5 if z < .3 else .36; m.horn([(x * .15, .66 + U, z * .115), (x * .19, .5 + U, z * .155), (x * .21, .68 + U - L, z * .18)], .085, ('#e0c48a', '#8a9a4a', '#c89a50')[i % 3], 'body', .025, 8, 'cloth', flat=.3)
        guertel(m, '#8a5a30', '#f0c048', .168, .66, .13)
        for i in range(11): a = -1.4 + i * .28; m.ball((S(a) * .172, .635 + U, Co(a) * .138), .011, '#f0c048', 'body', m=.9, ro=.2, n=6)
        for k in range(3): ringe(m, (0, 1.145 + U - k * .028, .006 + k * .012), (0, 1, .3 + k * .1), .06 + k * .018, .009, '#f0c048', 'body', m=.9, ro=.2)
        m.crystal((0, 1.04 + U, .135), (0, -1, .2), .03, .018, '#3ad0c0', 'body', m=-.3, n=6)
        for g in (1, -1):
            sd = 'l' if g > 0 else 'r'; ringe(m, (g * .168, H - .09, .01), (1, 0, .2), .04, .008, '#f0c048', 'head', m=.9, ro=.2); [ringe(m, m.arm[sd](.6 + k * .14), m.ax[sd], .039, .009, '#f0c048', 'a' + sd + '2', m=.9, ro=.2) for k in range(3)]; ringe(m, (g * .2, .96 + U, .012), (g * .4, -.9, 0), .054, .01, '#f0c048', 'a' + sd + '1', m=.9, ro=.2)
    figur('amara', '#8a5434', '#1e1412', '#5a3418', '#d8b878', '#c89a50', '#7a4e2c', haar, ex, frau=True, bauch='#8a5434', bein='eng', stiefel='hoch', sohle='#3a2616', senkel='#e0c48a', size=1.52, laecheln=.008, mund='#a8483e')
@mon
def rakan():
    """Rakan, Schattenläufer: Kapuze, Gesichtsmaske, roter Schal, leiser als ein Gedanke."""
    def haar(m):
        m.ell((0, H + .05, -.04), (.2, .21, .195), '#2c2a34', 'head', L='cloth', ro=.85, k=.008); m.horn([(0, H + .22, -.04), (0, H + .25, -.16), (0, H + .15, -.27)], .09, '#2c2a34', 'head', .012, 9, 'cloth')
        R = [(-.13, H - .17, .06), (-.172, H - .04, .11), (-.16, H + .1, .135), (-.09, H + .2, .145), (0, H + .228, .15), (.09, H + .2, .145), (.16, H + .1, .135), (.172, H - .04, .11), (.13, H - .17, .06)]
        for a, b in zip(R, R[1:]): m.cap(a, b, .034, .034, '#3a3844', 'head', L='cloth', k=.006)
        for i in range(5): t = i / 4 - .5; m.horn([(t * .2, H + .19, .13), (t * .24 + .01, H + .14, .172), (t * .2 - .02, H + .09, .182)], .028, '#16131a', 'head', .004, 6, 'hair')
    def ex(m):
        m.ell((0, H - .075, .05), (.165, .1, .168), '#1e1c24', 'head', L='cloth', ro=.85, k=.004); m.cap((0, H - .005, .186), (0, H - .05, .2), .024, .036, '#1e1c24', 'head', L='cloth', k=.01)
        for i in range(3): ringe(m, (0, 1.14 + U - i * .03, .005), (S(i * 2) * .1, 1, .2 * Co(i)), .105 + i * .016, .036, '#a8242e' if i % 2 == 0 else '#8a1c26', 'body', ro=.85)
        m.horn([(.06, 1.1 + U, -.11), (.1, .95 + U, -.22), (.05, .72 + U, -.27), (.11, .5 + U, -.3)], .07, '#a8242e', 'body', .03, 10, 'cloth', flat=.25); m.horn([(-.04, 1.1 + U, -.11), (-.07, .9 + U, -.21), (-.02, .66 + U, -.24)], .06, '#8a1c26', 'body', .025, 9, 'cloth', flat=.25)
        for i in range(7): a = (i / 7 * TAU) + .45; x, z = S(a), Co(a); m.horn([(x * .15, .7 + U, z * .12), (x * .19, .52 + U, z * .16), (x * .22, .3 + U, z * .2)], .085, '#3a2a30' if i % 2 else '#5a2028', 'body', .03, 8, 'cloth', flat=.3)
        guertel(m, '#4a3428', '#a8a4b0', .178, .72, .135); m.horn([(-.14, 1.1 + U, .09), (0, .92 + U, .16), (.15, .74 + U, .13)], .02, '#4a3428', 'body', .02, 8, 'leather', flat=.5)
        for g in (1, -1): sd = 'l' if g > 0 else 'r'; [m.ell((g * (.2 + .012 * k), 1.1 + U - k * .045, 0), (.078 - .006 * k, .032, .085), '#4a4854', 'a' + sd + '1', L='leather', ro=.45, k=.004) for k in range(3)]; m.cap(m.arm[sd](.25), m.arm[sd](.88), .066, .056, '#4a4854', 'a' + sd + '2', L='leather', ro=.45, k=.003)
    figur('rakan', '#d8a07a', '#16131a', '#4a2e1a', '#302e38', '#2a2832', '#2e2a30', haar, ex, aermel='#302e38', hand='#24222a', stiefel='hoch', sohle='#16141a', senkel='#5a5460', maske=1, size=1.55, braue=-.016)
@mon
def finn():
    """Finn, Nachwuchserfinder: Strubbelkopf, Schutzbrille, gelber Schal, riesiger Rucksack."""
    def ex(m):
        brille(m, '#ffd890', '#b8863a', .125, .05, '#6a4426', .035); ringe(m, (0, 1.11 + U, .005), (0, 1, .15), .1, .034, '#f0c030', 'body', ro=.85); m.horn([(.05, 1.09 + U, .12), (.07, 1.0 + U, .16), (.05, .9 + U, .165)], .04, '#f0c030', 'body', .025, 7, 'cloth', flat=.4)
        m.box((0, .92 + U, -.2), (.14, .19, .085), .05, '#7a5030', 'body', L='leather', ro=.6, k=.006); m.box((0, .84 + U, -.285), (.09, .08, .03), .025, '#8a5e3a', 'body', L='leather', k=.004); m.cap((-.14, 1.14 + U, -.2), (.14, 1.14 + U, -.2), .045, .045, '#4a7a6a', 'body', L='cloth', k=.003); tasche(m, 1, .85 + U, -.2, '#8a5e3a', 1.1, x=.155); tasche(m, -1, .85 + U, -.2, '#8a5e3a', 1.1, x=.155)
        for g in (1, -1): m.horn([(g * .11, 1.14 + U, -.1), (g * .115, 1.1 + U, .09), (g * .12, .95 + U, .135), (g * .15, .8 + U, .05)], .018, '#5a3a22', 'body', .018, 9, 'leather', flat=.5)
        guertel(m, '#5a3a22', '#e0b048', .172, .7, .132); m.cap((-.21, .6 + U, .305), (-.21, .86 + U, .325), .012, .012, '#9aa4b4', 'ar2', L='plain', m=.85, ro=.3, k=0); ringe(m, (-.21, .89 + U, .328), (0, .3, 1), .028, .012, '#9aa4b4', 'ar2', m=.85, ro=.3)
    figur('finn', '#f8c09a', '#6a3c1e', '#6a4a1e', '#c8ccd4', '#4a5a72', '#4a5060', lambda m: wuschel(m, '#6a3c1e', '#9a5c2e', 90, .105, .036, .9, .72), ex, arme='#c8ccd4', bein='kurz', hand='#4a3a30', stiefel=True, sohle='#d8d4cc', senkel='#f0c030', size=1.16, K=1.42, griff=True, D=.92, auge=.048, laecheln=.018)

if __name__ == '__main__':
    for n in (sys.argv[1:] or list(REG)): REG[n]()
