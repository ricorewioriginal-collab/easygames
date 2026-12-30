#!/usr/bin/env python3
"""AERU – eigene Figuren (Aeru, Funkel, Älteste, Eierdiebe, Wollis, Morbel) mit dem Formenbaukasten aus tools/aetherion/monster.py.
   Blick +Z, Meter. Aufruf: python3 tools/aeru/drachen.py [namen …]  →  aeru/assets/mon/<id>.bin"""
import os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'aetherion'))
import monster
from monster import Mon
monster.OUT = os.path.join(HERE, '..', '..', 'aeru', 'assets', 'mon')
S, Co, PI = math.sin, math.cos, math.pi
REG = {}
def mon(f): REG[f.__name__] = f; return f

def legs(m, H, L, W, col, lr, claw, foot=None, sp=.8):
    for n, z in (('f', L * sp), ('b', -L * sp)):
        for g, s in ((1, 'l'), (-1, 'r')):
            a = n + s; hip = (g * W * .8, H * .92, z); knee = (g * W * 1.08, H * .5, z + (.06 if n == 'f' else -.06) * H); ft = (g * W * 1.04, H * .1, z + (.02 if n == 'f' else .05) * H)
            m.bone(a + '1', 'body', hip); m.bone(a + '2', a + '1', knee)
            m.cap(hip, knee, lr * (1.9 if n == 'b' else 1.5), lr * 1.05, col, a + '1', L='scale', m=.05, ro=.5); m.cap(knee, ft, lr * 1.0, lr * .8, col, a + '2', L='scale', m=.05, ro=.5)
            m.ell((ft[0], H * .07, ft[2] + lr * .7), (lr * 1.15, lr * .8, lr * 1.5), foot or col, a + '2', L='scale', m=.05, ro=.5)
            for k in (-1, 0, 1): m.horn([(ft[0] + k * lr * .6, H * .08, ft[2] + lr * 1.7), (ft[0] + k * lr * .66, H * .05, ft[2] + lr * 2.2), (ft[0] + k * lr * .66, .004, ft[2] + lr * 2.45)], lr * .26, claw, a + '2', .003, 6)

@mon
def aeru():
    """Aeru: junger Sturmdrache, türkis mit Sonnenuntergangs-Flügeln, goldenen Hörnern und Flammenquaste am Schwanz."""
    m = Mon('aeru', 'hero', .0135, .045, rough=.001); m.meta['size'] = .9; m.meta['uv'] = 2.6
    sk, dk, be, hn, wg, ey = '#22aac4', '#127089', '#ffe2a6', '#ffc23e', '#ff6a3c', '#7a3df0'
    Y = .36
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, Y, 0)); m.bone('neck', 'body', (0, Y + .08, .2)); m.bone('head', 'neck', (0, Y + .3, .36)); m.bone('jaw', 'head', (0, Y + .25, .47))
    m.bone('tail1', 'body', (0, Y, -.24)); m.bone('tail2', 'tail1', (0, Y - .07, -.52)); m.bone('tail3', 'tail2', (0, Y - .1, -.8)); m.bone('wl', 'body', (.1, Y + .13, .04)); m.bone('wr', 'body', (-.1, Y + .13, .04))
    m.ell((0, Y + .04, .07), (.16, .155, .25), sk, 'body', L='scale', m=.04, ro=.4); m.ell((0, Y + .01, -.13), (.14, .14, .2), sk, 'body', L='scale', m=.04, ro=.4); m.ell((0, Y - .05, .03), (.115, .09, .27), be, 'body', L='plain', ro=.55)
    m.cap((0, Y + .08, .17), (0, Y + .27, .33), .098, .08, sk, 'neck', L='scale', m=.04, ro=.4); m.cap((0, Y + .04, .19), (0, Y + .22, .37), .068, .054, be, 'neck', L='plain', ro=.55)
    H = Y + .34
    m.ell((0, H, .38), (.152, .138, .148), sk, 'head', L='scale', m=.04, ro=.38); m.cap((0, H - .035, .47), (0, H - .065, .6), .102, .076, sk, 'head', L='scale', k=.05, m=.04, ro=.38)
    m.ell((0, H - .055, .565), (.087, .052, .07), sk, 'head', k=.04, L='scale'); m.ell((0, H - .125, .51), (.078, .033, .095), be, 'jaw', k=.02, L='plain', ro=.55)
    m.ell((0, H - .095, .525), (.072, .02, .075), '#5a1a30', 'head', cut=True, k=-.01)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.ell((g * .1, H - .05, .43), (.062, .062, .062), sk, 'head', L='scale')
        m.eye((g * .074, H + .025, .49), .05, ey, 'head', (g * .48, .12, 1))
        m.horn([(g * .065, H + .07, .5), (g * .09, H + .082, .49), (g * .118, H + .07, .465)], .02, sk, 'head', .01, 6, 'scale', flat=.45)  # Lid
        m.horn([(g * .03, H - .04, .615), (g * .034, H - .036, .63)], .012, '#0e3a44', 'head', .006, 5)
        m.horn([(g * .04, H + .085, .47), (g * .09, H + .1, .46), (g * .125, H + .085, .43)], .016, dk, 'head', .006, 6, 'scale', flat=.5)
        m.horn([(g * .07, H + .1, .34), (g * .13, H + .17, .23), (g * .165, H + .195, .09), (g * .15, H + .15, -.03)], .036, hn, 'head', .004, 9, ridge=.07)
        m.horn([(g * .12, H + .03, .31), (g * .19, H + .05, .21), (g * .22, H + .01, .13)], .022, hn, 'head', .003, 7)
        m.wing((g * .12, H - .01, .33), [(g * .2, H + .09, .26), (g * .27, H + .01, .21), (g * .22, H - .09, .25)], wg, 'head', sk, .12)
        m.wing((g * .1, Y + .14, .04), [(g * .22, Y + .34, .02), (g * .48, Y + .38, -.1), (g * .56, Y + .18, -.24), (g * .4, Y + .05, -.25), (g * .16, Y + .06, -.15)], wg, 'w' + s, hn, .16)
    for i in range(11):
        t = i / 10; z = .3 - t * 1.05; y = H + .13 - t * .3 if z > .2 else Y + .17 - (.2 - z) * .2
        b = 'head' if z > .27 else 'neck' if z > .16 else 'body' if z > -.24 else 'tail1' if z > -.52 else 'tail2'
        m.horn([(0, y - .03, z + .02), (0, y + .055 * (1 - t * .5), z - .03), (0, y + .06 * (1 - t * .5), z - .08)], .026 * (1 - t * .4), hn, b, .003, 6, 'plain', flat=.35)
    m.cap((0, Y, -.24), (0, Y - .07, -.52), .105, .068, sk, 'tail1', L='scale', m=.04, ro=.4); m.cap((0, Y - .07, -.52), (0, Y - .1, -.8), .068, .04, sk, 'tail2', L='scale', m=.04, ro=.4); m.cap((0, Y - .1, -.8), (0, Y - .08, -1.0), .04, .02, sk, 'tail3', L='scale')
    for a, c in ((-.5, wg), (0, hn), (.5, wg)): m.horn([(0, Y - .08, -.98), (S(a) * .09, Y - .03 - abs(a) * .04, -1.08), (S(a) * .12, Y + .01, -1.2)], .05, c, 'tail3', .004, 7, 'plain', m=-.25, ro=.3, flat=.25)
    legs(m, Y - .04, .17, .1, sk, .046, '#fff3dc')
    m.build()

@mon
def funkel():
    """Funkel: Glühkäfer mit leuchtendem Hinterleib – Begleiter, zeigt die Lebenskraft."""
    m = Mon('funkel', 'fly', .008, .02); m.meta['size'] = .3; m.meta['fly'] = 0
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .0, 0)); m.bone('head', 'body', (0, .02, .07)); m.bone('wl', 'body', (.02, .04, .01)); m.bone('wr', 'body', (-.02, .04, .01)); m.bone('tail1', 'body', (0, -.01, -.05))
    m.ell((0, .01, .0), (.035, .033, .045), '#3a2a5a', 'body', L='plain', ro=.3); m.ell((0, .025, .075), (.03, .028, .028), '#3a2a5a', 'head', L='plain', ro=.3)
    m.ell((0, -.01, -.075), (.04, .036, .055), '#fff2a0', 'tail1', L='plain', m=-.95, ro=.2)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.eye((g * .018, .035, .098), .012, '#2a1a4a', 'head', (g * .5, .1, 1))
        m.horn([(g * .012, .05, .09), (g * .03, .09, .11), (g * .05, .1, .1)], .004, '#3a2a5a', 'head', .002, 5)
        m.wing((g * .02, .04, .01), [(g * .09, .1, -.02), (g * .14, .06, -.08), (g * .08, .03, -.08)], '#cfe8ff', 'w' + s, '#ffffff', .1)
    m.build()

def elder(id, sk, be, hn, rb, beard=None, staff=None, hat=None, wingc=None, size=1.0, eyec='#3a2410'):
    """Älteste Drachen: groß, gemütlich, zweibeinig stehend mit Umhang/Bart – jeder anders."""
    m = Mon(id, 'elder', .02, .07, rough=.002); m.meta['size'] = 1.6 * size; m.meta['uv'] = 2.2
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .8, 0)); m.bone('head', 'body', (0, 1.45, .12)); m.bone('jaw', 'head', (0, 1.38, .3))
    m.bone('tail1', 'body', (0, .5, -.25)); m.bone('tail2', 'tail1', (0, .25, -.7)); m.bone('wl', 'body', (.16, 1.22, -.16)); m.bone('wr', 'body', (-.16, 1.22, -.16))
    m.ell((0, .78, 0), (.3, .4, .28), sk, 'body', L='scale', m=.05, ro=.5); m.ell((0, .74, .1), (.22, .34, .2), be, 'body', L='plain', ro=.6); m.ell((0, 1.18, 0), (.26, .2, .22), sk, 'body', L='scale', m=.05, ro=.5)
    m.ell((0, 1.52, .16), (.24, .21, .22), sk, 'head', L='scale', m=.05, ro=.45); m.cap((0, 1.47, .3), (0, 1.42, .56), .16, .12, sk, 'head', L='scale', k=.05); m.ell((0, 1.34, .42), (.12, .045, .15), be, 'jaw', L='plain', k=.02)
    if rb: m.ell((0, .9, -.04), (.36, .55, .32), rb, 'body', L='cloth', ro=.85, k=.03); m.cap((0, 1.25, -.05), (0, .3, -.12), .3, .4, rb, 'body', L='cloth', ro=.85, k=.08)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.eye((g * .1, 1.58, .33), .048, eyec, 'head', (g * .5, .1, 1)); m.horn([(g * .05, 1.6, .25), (g * .1, 1.63, .23), (g * .14, 1.61, .2)], .02, '#f2ead8' if beard else sk, 'head', .008, 6, flat=.5)
        m.horn([(g * .1, 1.62, .08), (g * .2, 1.76, -.04), (g * .26, 1.8, -.2), (g * .24, 1.72, -.3)], .05, hn, 'head', .005, 9, ridge=.08)
        m.bone('a' + s + '1', 'body', (g * .26, 1.2, .05)); m.bone('a' + s + '2', 'a' + s + '1', (g * .36, .92, .14)); m.cap((g * .26, 1.2, .05), (g * .36, .92, .14), .08, .065, rb or sk, 'a' + s + '1', L='brocade' if rb else 'scale'); m.cap((g * .36, .92, .14), (g * .3, .76, .3), .06, .055, sk, 'a' + s + '2', L='scale')
        m.bone('l' + s + '1', 'body', (g * .16, .5, 0)); m.bone('l' + s + '2', 'l' + s + '1', (g * .2, .26, .05)); m.cap((g * .16, .5, 0), (g * .2, .26, .05), .12, .09, sk, 'l' + s + '1', L='scale'); m.cap((g * .2, .26, .05), (g * .2, .07, 0), .08, .07, sk, 'l' + s + '2', L='scale'); m.ell((g * .2, .05, .08), (.09, .05, .14), sk, 'l' + s + '2', L='scale')
        m.wing((g * .14, 1.22, -.18), [(g * .4, 1.62, -.3), (g * .9, 1.55, -.5), (g * .85, 1.0, -.55), (g * .4, .85, -.4)], wingc or hn, 'w' + s, sk, .14)
    m.cap((0, .5, -.25), (0, .25, -.7), .14, .08, sk, 'tail1', L='scale'); m.cap((0, .25, -.7), (0, .12, -1.1), .08, .02, sk, 'tail2', L='scale')
    if beard:
        for i in range(7): a = (i / 6 - .5) * 1.4; m.horn([(S(a) * .1, 1.36, .34 + Co(a) * .06), (S(a) * .12, 1.15, .36), (S(a) * .06, .95 - abs(a) * .05, .32)], .045, beard, 'jaw', .006, 7, 'hair', flat=.6)
    if staff: m.cap((-.3, .1, .36), (-.32, 1.35, .38), .025, .03, '#6a4a2a', 'ar2', L='leather'); m.crystal((-.32, 1.38, .38), (0, 1, 0), .22, .07, staff, 'ar2', m=-.7, n=5)
    if hat: m.cap((0, 1.66, .12), (0, 2.1, .02), .17, .01, hat, 'head', L='brocade', k=.02); m.ell((0, 1.64, .14), (.26, .03, .24), hat, 'head', L='brocade', k=.01)
    m.build()

for n, kw in dict(
    alt_sonne=dict(sk='#d89a3a', be='#ffe9b8', hn='#fff0c8', rb='#7a2a3a', beard='#f4efe4', staff='#ffd860'),
    alt_moos=dict(sk='#5f9a4a', be='#e8e0a8', hn='#d8c08a', rb=None, beard='#c8d8a0', wingc='#a8d870'),
    alt_frost=dict(sk='#6aa8d8', be='#eaf6ff', hn='#ffffff', rb='#2a3a7a', hat='#3a4aa0', staff='#a8ecff'),
    alt_glut=dict(sk='#c8503a', be='#ffd8a8', hn='#3a2420', rb=None, wingc='#ffb040', eyec='#ffcf3a'),
    alt_sturm=dict(sk='#8a6ad0', be='#f0e4ff', hn='#ffe8a0', rb='#2a6a6a', beard='#e8e0f4'),
    alt_stein=dict(sk='#8a8478', be='#d8ceb8', hn='#4a4440', rb='#5a3a2a', beard='#bcb4a4', size=1.1)).items():
    REG[n] = (lambda n=n, kw=kw: elder(n, **kw))

@mon
def dieb():
    """Eierdieb: flinker Kapuzenwiesel mit Sack auf dem Rücken."""
    m = Mon('dieb', 'biped', .013, .04, rough=.002); m.meta['size'] = .9; m.meta['uv'] = 2; f, h, sack = '#b88a5a', '#3f7a4a', '#c8b07a'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .42, 0)); m.bone('head', 'body', (0, .78, .06)); m.bone('jaw', 'head', (0, .74, .16)); m.bone('tail1', 'body', (0, .36, -.12)); m.bone('tail2', 'tail1', (0, .3, -.42))
    m.ell((0, .55, 0), (.14, .2, .12), h, 'body', L='cloth'); m.ell((0, .84, .08), (.13, .12, .13), f, 'head', L='hair'); m.cap((0, .82, .16), (0, .8, .28), .07, .03, f, 'head', L='hair', k=.03); m.ball((0, .8, .29), .018, '#1a1014', 'head')
    m.ell((0, .9, -.02), (.16, .15, .14), h, 'head', L='cloth', k=.02); m.ell((0, .87, .14), (.135, .035, .1), '#2a2030', 'head', L='cloth', k=.01)
    m.ell((0, .56, -.16), (.15, .17, .12), sack, 'body', L='cloth', k=.03); m.cap((-.08, .7, .06), (.1, .4, .1), .02, .02, '#6a4a2a', 'body', L='leather', k=0)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.eye((g * .05, .875, .2), .03, '#ffcf3a', 'head', (g * .4, .1, 1), slit=True); m.cap((g * .07, .96, .06), (g * .12, 1.06, .0), .035, .01, f, 'head', L='hair')
        m.bone('a' + s + '1', 'body', (g * .12, .66, .02)); m.bone('a' + s + '2', 'a' + s + '1', (g * .2, .5, .08)); m.cap((g * .12, .66, .02), (g * .2, .5, .08), .04, .032, h, 'a' + s + '1', L='cloth'); m.cap((g * .2, .5, .08), (g * .2, .38, .16), .03, .028, f, 'a' + s + '2', L='hair')
        m.bone('l' + s + '1', 'body', (g * .07, .38, 0)); m.bone('l' + s + '2', 'l' + s + '1', (g * .09, .2, .04)); m.cap((g * .07, .4, 0), (g * .09, .2, .04), .05, .035, f, 'l' + s + '1', L='hair'); m.cap((g * .09, .2, .04), (g * .09, .05, -.02), .03, .025, f, 'l' + s + '2', L='hair'); m.ell((g * .09, .03, .04), (.035, .025, .07), '#3a2a1a', 'l' + s + '2', L='leather')
    m.cap((0, .36, -.12), (0, .32, -.42), .05, .06, f, 'tail1', L='hair'); m.cap((0, .32, -.42), (0, .45, -.7), .06, .02, '#e8d8b8', 'tail2', L='hair')
    m.build()

@mon
def wolli():
    """Wolli: kleines Flauschtier – Futter für Funkel (anfeuern → Lichtfalter)."""
    m = Mon('wolli', 'hop', .012, .04, rough=.012, grain=2); m.meta['size'] = .5
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .2, 0)); m.bone('head', 'body', (0, .26, .14)); m.bone('jaw', 'head', (0, .22, .2))
    m.ell((0, .24, 0), (.17, .15, .19), '#fbf4e6', 'body', L='hair'); m.ell((0, .24, .17), (.08, .075, .07), '#3a2c2a', 'head', L='leather', k=.02)
    for g in (1, -1):
        m.eye((g * .035, .27, .225), .016, '#2a1a1a', 'head', (g * .4, .1, 1)); m.cap((g * .07, .28, .14), (g * .13, .25, .12), .025, .015, '#3a2c2a', 'head', L='leather')
        for z in (.08, -.08): m.cap((g * .08, .12, z), (g * .08, .02, z), .026, .022, '#3a2c2a', 'body', L='leather')
    m.build()

@mon
def morbel():
    """Morbel, der Graumacher: gebeugter Hexer mit Spitzhut, Laternenstab und Mantel aus Nebel."""
    m = Mon('morbel', 'biped', .03, .07, rough=.003); m.meta['size'] = 2.2; sk, rb, tr = '#8a9a8a', '#3a3450', '#c8b8e8'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, 1.0, 0)); m.bone('head', 'body', (0, 1.75, .3)); m.bone('jaw', 'head', (0, 1.66, .45))
    m.ell((0, 1.05, -.05), (.42, .55, .36), rb, 'body', L='brocade', ro=.8); m.cap((0, 1.2, -.05), (0, .15, -.1), .35, .62, rb, 'body', L='brocade', ro=.85, k=.1); m.ell((0, 1.5, .05), (.34, .25, .3), rb, 'body', L='brocade')
    m.ell((0, 1.78, .34), (.2, .19, .2), sk, 'head', L='leather'); m.cap((0, 1.74, .48), (0, 1.62, .72), .09, .04, sk, 'head', L='leather', k=.04); m.ell((0, 1.62, .44), (.13, .05, .1), sk, 'jaw', L='leather', k=.03)
    m.cap((0, 1.9, .3), (.05, 2.6, .0), .3, .02, '#2a2440', 'head', L='brocade', k=.03); m.ell((0, 1.9, .3), (.42, .04, .4), '#2a2440', 'head', L='brocade', k=.02); m.cap((.05, 2.58, 0), (.3, 2.7, -.2), .03, .01, '#2a2440', 'head', L='brocade')
    for i in range(9): a = (i / 8 - .5) * 1.6; m.horn([(S(a) * .14, 1.6, .44 + Co(a) * .04), (S(a) * .16, 1.38, .46), (S(a) * .1, 1.15, .4)], .04, '#d8d8d0', 'jaw', .005, 6, 'hair', flat=.6)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.eye((g * .085, 1.84, .5), .04, '#e8ff7a', 'head', (g * .3, 0, 1), glow=True); m.cap((g * .17, 1.8, .3), (g * .38, 1.9, .2), .06, .01, sk, 'head', L='leather')
        m.bone('a' + s + '1', 'body', (g * .36, 1.5, .05)); m.bone('a' + s + '2', 'a' + s + '1', (g * .54, 1.15, .2)); m.cap((g * .36, 1.5, .05), (g * .54, 1.15, .2), .13, .12, rb, 'a' + s + '1', L='brocade'); m.cap((g * .54, 1.15, .2), (g * .56, .92, .42), .12, .1, rb, 'a' + s + '2', L='brocade'); m.ell((g * .56, .86, .48), (.07, .08, .08), sk, 'a' + s + '2', L='leather')
        m.bone('l' + s + '1', 'body', (g * .18, .6, 0)); m.bone('l' + s + '2', 'l' + s + '1', (g * .2, .3, .04))
    m.cap((-.58, .05, .5), (-.6, 2.2, .52), .035, .04, '#4a3a2a', 'ar2', L='leather'); m.cap((-.6, 2.2, .52), (-.5, 2.36, .56), .03, .02, '#4a3a2a', 'ar2', L='leather'); m.ell((-.5, 2.25, .6), (.1, .12, .1), tr, 'ar2', L='plain', m=-.85, ro=.1)
    m.build()

if __name__ == '__main__':
    for n in (sys.argv[1:] or list(REG)): REG[n]()
