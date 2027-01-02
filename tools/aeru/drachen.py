#!/usr/bin/env python3
"""AERU – eigene Figuren (Aeru, Funkel, Älteste, Eierdiebe, Wollis, Morbel) mit dem Formenbaukasten aus tools/aetherion/monster.py.
   Blick +Z, Meter. Aufruf: python3 tools/aeru/drachen.py [namen …]  →  aeru/assets/mon/<id>.bin"""
import os, sys, math
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'aetherion'))
import monster
from monster import Mon
monster.OUT = os.path.join(HERE, '..', '..', 'aeru', 'assets', 'mon')
S, Co, PI = math.sin, math.cos, math.pi
REG = {}
V = lambda p: tuple(p)
def auge(m, c, r, col, b, d=(0, 0, 1), glow=False, pup='#0a0710', white='#f8f4ec', slit=False):
    """Rundes Trickfilmauge: Iris, dunkler Rand, Pupille und Glanzlichter liegen als saubere Kappen auf dem Augapfel"""
    c = np.array(c, float); d = np.array(d, float); d /= np.linalg.norm(d)
    if glow: m.ball(tuple(c), r, col, b, m=-.9, ro=.1); return
    h = np.cross((0, 1, 0), d); h /= np.linalg.norm(h); u = np.cross(d, h); m.ball(tuple(c), r, white, b, ro=.12)
    def kappe(R, w, f, mx=0., my=0., sx=1., m_=0, ro=.06):
        n, k = 28, 5; e = d + h * mx + u * my; e /= np.linalg.norm(e); P = [c + e * R]; F = []
        for i in range(1, k + 1):
            t = w * i / k
            for j in range(n): a = j / n * TAU; P.append(c + R * (Co(t) * e + S(t) * (Co(a) * h * sx + S(a) * u)))
        for j in range(n):
            q = (j + 1) % n; F.append([0, 1 + j, 1 + q])
            for i in range(k - 1): A, B = 1 + i * n, 1 + (i + 1) * n; F += [[A + j, B + j, B + q], [A + j, B + q, A + q]]
        m.raw(P, F, f, b, 'plain', m_, ro, True)
    dk = lerpc(col, '#000000', .55); kappe(r * 1.02, .86, dk); kappe(r * 1.035, .74, col); kappe(r * 1.045, .45, lerpc(col, '#ffffff', .22), 0, -.2); kappe(r * 1.055, .42 if not slit else .56, pup, sx=.45 if slit else 1); kappe(r * 1.07, .17, '#ffffff', .24, .3, ro=.02); kappe(r * 1.07, .08, '#ffffff', -.26, -.28, ro=.02)
Mon.eye = auge

def lerp(a, b, t): return tuple(x + (y - x) * t for x, y in zip(a, b))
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
    """Funkel: Glutkolibri mit langem Schnabel, Federschopf und leuchtenden Schwanzfedern – Begleiter, zeigt die Lebenskraft."""
    m = Mon('funkel', 'fly', .006, .009); m.meta['size'] = .3; m.meta['fly'] = 0
    bk, hd, be, gl, sn = '#b8124e', '#e01a5c', '#fff0d2', '#ffe98a', '#5a3a4a'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, 0, 0)); m.bone('head', 'body', (0, .05, .05)); m.bone('wl', 'body', (.035, .035, 0)); m.bone('wr', 'body', (-.035, .035, 0)); m.bone('tail1', 'body', (0, -.035, -.055))
    m.cap((0, .035, .03), (0, -.03, -.05), .05, .033, bk, 'body', L='plain', ro=.35); m.ell((0, .012, .03), (.037, .044, .036), '#ffc46a', 'body', k=.003, L='plain', m=-.3, ro=.5)
    m.ell((0, .047, .064), (.036, .016, .02), gl, 'body', L='plain', m=-.9, ro=.3, k=.003)
    m.ell((0, .092, .062), (.05, .046, .048), hd, 'head', L='plain', ro=.35)
    m.horn([(0, .083, .105), (0, .08, .155), (0, .066, .215)], .0105, sn, 'head', .0025, 8, 'plain')
    for a, h in ((-.5, .062), (0, .082), (.5, .062)): m.horn([(S(a) * .014, .128, .05), (S(a) * .034, .128 + h * .7, .025), (S(a) * .05, .125 + h, -.018)], .0115, gl if not a else '#ff9a3c', 'head', .002, 6, 'plain', m=-.5 if not a else 0, ro=.35, flat=.45)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.eye((g * .033, .1, .094), .0155, '#2a1a4a', 'head', (g * .62, .1, 1))
        m.wing((g * .032, .04, .01), [(g * .085, .088, .012), (g * .175, .1, -.035), (g * .15, .055, -.07), (g * .07, .02, -.055)], '#ffb04a', 'w' + s, bk, .1)
        m.horn([(g * .014, -.045, .004), (g * .017, -.07, .012)], .006, sn, 'body', .003, 5)
        m.horn([(g * .012, -.035, -.055), (g * .045, -.085, -.12), (g * .085, -.09, -.2)], .016, '#ff9a3c', 'tail1', .006, 7, 'plain', m=-.35, ro=.3, flat=.4); m.ell((g * .088, -.088, -.208), (.016, .01, .022), gl, 'tail1', L='plain', m=-.95, ro=.2)
    m.horn([(0, -.035, -.055), (0, -.1, -.13), (0, -.125, -.235)], .019, gl, 'tail1', .007, 8, 'plain', m=-.8, ro=.25, flat=.4); m.ell((0, -.126, -.245), (.02, .013, .028), '#fff6c0', 'tail1', L='plain', m=-.95, ro=.2)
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
    """Krümeldieb: flinker Kapuzenwiesel mit Banditenmaske, Schal, Gürteltasche, geringeltem Puschelschwanz und geflicktem Sack (Ei lugt heraus)."""
    m = Mon('dieb', 'biped', .011, .035, rough=.0015); m.meta['size'] = .9; m.meta['uv'] = 2.4
    f, fb, h, h2, sack, mk = '#c8925a', '#f4e2c4', '#3f7a4a', '#2c5a36', '#c8b07a', '#2a1e2a'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .42, 0)); m.bone('head', 'body', (0, .8, .06)); m.bone('jaw', 'head', (0, .76, .17)); m.bone('tail1', 'body', (0, .34, -.12)); m.bone('tail2', 'tail1', (0, .3, -.42)); m.bone('tail3', 'tail2', (0, .44, -.66))
    # Körper: Tunika mit Saum, Bauchfell, Gürtel mit Schnalle und Tasche
    m.ell((0, .56, 0), (.15, .2, .13), h, 'body', L='cloth', ro=.85); m.ell((0, .4, .01), (.155, .07, .135), h2, 'body', L='cloth', k=.03)
    for i in range(7): a = (i / 6 - .5) * 2.6; m.ell((S(a) * .15, .35, Co(a) * .12 + .01), (.045, .05, .03), h2, 'body', L='cloth', k=.02)
    m.ell((0, .56, .08), (.09, .13, .06), fb, 'body', L='hair', k=.03)
    m.cap((-.16, .45, 0), (.16, .45, 0), .03, .03, '#5a3a22', 'body', L='leather', k=.01); m.box((0, .45, .135), (.035, .03, .01), .006, '#ffcf5a', 'body', L='plain', m=.9, ro=.25)
    m.ell((.12, .4, .08), (.045, .055, .035), '#7a5232', 'body', L='leather', k=.01); m.ball((.12, .43, .115), .01, '#ffcf5a', 'body', m=.9)
    # Schal mit flatterndem Zipfel
    m.cap((-.11, .74, .02), (.11, .74, .02), .055, .055, '#d8402a', 'body', L='cloth', k=.03); m.cap((.06, .72, -.08), (.12, .58, -.2), .04, .025, '#d8402a', 'body', L='cloth', k=.02)
    for x in (-.06, 0, .06): m.ell((x, .745, .08), (.012, .045, .006), '#f0c040', 'body', L='cloth', k=.005)
    # Kopf: große Chibi-Proportionen wie Aeru
    H = .87
    m.ell((0, H, .08), (.15, .135, .14), f, 'head', L='hair', ro=.7); m.ell((0, H - .05, .16), (.1, .07, .08), fb, 'head', L='hair', k=.03)
    m.cap((0, H - .02, .18), (0, H - .04, .29), .07, .04, f, 'head', L='hair', k=.035); m.ell((0, H - .06, .26), (.05, .03, .04), fb, 'jaw', L='hair', k=.02)
    m.ball((0, H - .025, .305), .022, '#1a1014', 'head', ro=.15); m.ell((0, H - .085, .24), (.03, .012, .02), '#5a1a30', 'head', cut=True, k=-.005)
    m.horn([(.012, H - .09, .25), (.014, H - .11, .25), (.012, H - .12, .245)], .008, '#fffbe8', 'jaw', .005, 5)  # Zähnchen
    m.ell((0, H + .02, .2), (.15, .035, .07), mk, 'head', L='cloth', k=.012)  # Banditenmaske
    m.cap((-.13, H + .02, .12), (-.2, H, -.02), .02, .012, mk, 'head', L='cloth'); m.cap((-.2, H, -.02), (-.24, H - .07, -.07), .014, .008, mk, 'head', L='cloth')
    for g, sd in ((1, 'l'), (-1, 'r')):
        m.eye((g * .055, H + .025, .225), .033, '#ffcf3a', 'head', (g * .35, .1, 1))
        m.horn([(g * .025, H + .07, .23), (g * .06, H + .085, .225), (g * .09, H + .07, .2)], .012, '#5a3a22', 'head', .006, 6, 'hair', flat=.5)  # freche Braue
        for k in (-1, 0, 1): m.horn([(g * .04, H - .04, .29), (g * .1, H - .035 + k * .015, .3), (g * .16, H - .03 + k * .03, .28)], .003, '#fff8e8', 'head', .001, 4)
        m.bone('a' + sd + '1', 'body', (g * .13, .67, .02)); m.bone('a' + sd + '2', 'a' + sd + '1', (g * .2, .5, .08))
        m.cap((g * .13, .67, .02), (g * .2, .5, .08), .045, .035, h, 'a' + sd + '1', L='cloth'); m.ell((g * .2, .5, .08), (.042, .04, .042), h2, 'a' + sd + '1', L='cloth', k=.02)
        m.cap((g * .2, .5, .08), (g * .21, .39, .15), .03, .026, f, 'a' + sd + '2', L='hair'); m.ell((g * .21, .37, .16), (.035, .032, .035), fb, 'a' + sd + '2', L='hair', k=.02)
        for k in (-1, 0, 1): m.cap((g * (.21 + k * .015), .355, .185), (g * (.21 + k * .02), .335, .2), .009, .007, fb, 'a' + sd + '2', L='hair', k=.005)
        m.bone('l' + sd + '1', 'body', (g * .075, .38, 0)); m.bone('l' + sd + '2', 'l' + sd + '1', (g * .09, .2, .04))
        m.cap((g * .075, .4, 0), (g * .09, .2, .04), .055, .036, f, 'l' + sd + '1', L='hair'); m.cap((g * .09, .2, .04), (g * .09, .06, -.01), .032, .026, f, 'l' + sd + '2', L='hair')
        m.ell((g * .09, .035, .045), (.042, .03, .08), '#4a3020', 'l' + sd + '2', L='leather', ro=.6); m.cap((g * .09, .07, -.02), (g * .09, .1, -.02), .036, .038, '#3a2418', 'l' + sd + '2', L='leather', k=.01)
    # Kapuze mit Ohren, die durch Löcher stechen
    m.ell((0, H + .05, .02), (.175, .165, .155), h, 'head', L='cloth', k=.025, ro=.9); m.ell((0, H + .04, .12), (.15, .14, .06), h, 'head', cut=True, k=.02)
    m.ell((0, H - .02, .14), (.16, .03, .03), h2, 'head', L='cloth', k=.015)
    for g in (1, -1): m.cap((g * .08, H + .14, .02), (g * .15, H + .25, -.02), .045, .012, f, 'head', L='hair', k=.02); m.ell((g * .12, H + .2, .0), (.018, .04, .01), '#e8a0a0', 'head', L='plain', k=.01)
    m.cap((0, H + .1, -.12), (0, H - .05, -.22), .07, .03, h, 'head', L='cloth', k=.03)  # Kapuzenzipfel
    # Sack mit Flicken und Seil, Ei lugt heraus
    m.ell((0, .58, -.18), (.16, .18, .13), sack, 'body', L='cloth', k=.03, ro=.95); m.ell((0, .76, -.18), (.08, .05, .07), sack, 'body', L='cloth', k=.03)
    m.box((.1, .55, -.27), (.05, .05, .01), .01, '#8a6a4a', 'body', L='cloth'); m.box((-.06, .64, -.3), (.04, .035, .01), .01, '#a8402a', 'body', L='cloth')
    m.cap((0, .78, -.18), (0, .8, -.17), .06, .06, '#7a5a32', 'body', L='leather', k=.01); m.ell((.03, .84, -.16), (.05, .065, .05), '#fff0d0', 'body', L='plain', ro=.25)
    m.cap((-.1, .72, .07), (.12, .42, .1), .014, .014, '#7a5a32', 'body', L='leather', k=0); m.cap((.1, .72, .07), (.1, .72, -.1), .014, .014, '#7a5a32', 'body', L='leather', k=0)
    # Geringelter Puschelschwanz
    for i in range(6):
        t0, t1 = i / 6, (i + 1) / 6; P = lambda t: (S(t * 2) * .04, .34 - .1 * t + .3 * t * t, -.12 - .6 * t); b = 'tail1' if t0 < .4 else 'tail2' if t0 < .75 else 'tail3'
        m.cap(P(t0), P(t1), .05 + .04 * S(t0 * PI), .05 + .04 * S(t1 * PI), fb if i % 2 else '#7a4a2a', b, L='hair', k=.02, ro=.85)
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
    """Morbel, der Graumacher: gebeugter Hexer mit krummem Spitzhut (Schnalle, Flicken), Kragenumhang, langem Bart, Hakennase und Laternenstab mit grauvioletter Flamme."""
    m = Mon('morbel', 'biped', .022, .06, rough=.0025); m.meta['size'] = 2.2; m.meta['uv'] = 2
    sk, sk2, rb, rb2, tr, gd = '#8aa08e', '#6a8070', '#3a3450', '#262038', '#c8b8ff', '#c8a040'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, 1.0, 0)); m.bone('head', 'body', (0, 1.72, .32)); m.bone('jaw', 'head', (0, 1.62, .46))
    # Robe: weit, mit Saum, Goldborte, Gürtelstrick mit Amulett
    m.ell((0, 1.05, -.05), (.42, .55, .36), rb, 'body', L='brocade', ro=.8); m.cap((0, 1.2, -.05), (0, .12, -.1), .35, .66, rb, 'body', L='brocade', ro=.85, k=.1)
    for i in range(10): a = (i / 9 - .5) * 2.8; m.ell((S(a) * .64, .1, Co(a) * .58 - .1), (.12, .08, .1), gd, 'body', L='brocade', k=.05)
    m.cap((-.38, 1.0, .25), (.38, 1.0, .25), .06, .06, '#8a7a5a', 'body', L='leather', k=.04); m.cap((.12, .98, .32), (.16, .7, .36), .03, .02, '#8a7a5a', 'body', L='leather', k=.02)
    m.ball((.16, .66, .37), .055, '#5a5068', 'body', m=.7, ro=.2); m.ball((.16, .66, .41), .028, tr, 'body', L='plain', ro=.05)
    # Kragenumhang mit hohem Stehkragen
    m.ell((0, 1.5, .02), (.46, .28, .38), rb2, 'body', L='brocade', k=.04); m.cap((0, 1.5, -.1), (0, .4, -.32), .44, .52, rb2, 'body', L='brocade', ro=.9, k=.08)
    for g in (1, -1): m.horn([(g * .2, 1.5, .18), (g * .36, 1.78, .1), (g * .42, 1.95, -.02)], .07, rb2, 'body', .02, 6, 'brocade', flat=.25)
    # Kopf: Hakennase, Warze, buschige Brauen, grimmige Augen
    H = 1.78
    m.ell((0, H, .4), (.23, .22, .22), sk, 'head', L='leather', ro=.7); m.ell((0, H - .1, .44), (.15, .07, .12), sk2, 'jaw', L='leather', k=.03)
    m.horn([(0, H - .02, .58), (0, H - .06, .72), (0, H - .14, .78), (0, H - .2, .76)], .06, sk, 'head', .02, 8, 'leather', flat=.85); m.ball((.03, H - .08, .7), .018, sk2, 'head')
    m.ell((0, H - .12, .53), (.07, .015, .03), '#2a1020', 'head', cut=True, k=-.01)
    for g, sd in ((1, 'l'), (-1, 'r')):
        m.eye((g * .09, H + .04, .58), .05, '#e8ff7a', 'head', (g * .3, -.05, 1), glow=True, slit=True)
        m.horn([(g * .03, H + .11, .6), (g * .1, H + .14, .6), (g * .18, H + .17, .54), (g * .24, H + .2, .46)], .028, '#d8d8d0', 'head', .006, 7, 'hair', flat=.5)
        m.cap((g * .17, H + .0, .32), (g * .36, H + .08, .2), .07, .012, sk, 'head', L='leather', k=.03)
        m.bone('a' + sd + '1', 'body', (g * .38, 1.52, .05)); m.bone('a' + sd + '2', 'a' + sd + '1', (g * .56, 1.15, .22))
        m.cap((g * .38, 1.52, .05), (g * .56, 1.15, .22), .14, .13, rb, 'a' + sd + '1', L='brocade'); m.cap((g * .56, 1.15, .22), (g * .6, .95, .44), .13, .17, rb, 'a' + sd + '2', L='brocade')
        m.cap((g * .6, .97, .44), (g * .61, .93, .48), .15, .14, rb2, 'a' + sd + '2', L='brocade', k=.02)
        m.ell((g * .6, .86, .5), (.07, .07, .075), sk, 'a' + sd + '2', L='leather')
        for k in (-1, 0, 1, 2): m.horn([(g * (.6 + k * .025), .83, .55), (g * (.61 + k * .03), .76, .6), (g * (.6 + k * .03), .7, .58)], .014, sk, 'a' + sd + '2', .006, 5, 'leather')
        m.bone('l' + sd + '1', 'body', (g * .18, .6, 0)); m.bone('l' + sd + '2', 'l' + sd + '1', (g * .2, .3, .04))
        m.ell((g * .2, .03, .28), (.1, .06, .16), '#2a2030', 'body', L='leather', ro=.5); m.horn([(g * .2, .05, .4), (g * .22, .1, .5), (g * .2, .16, .5)], .04, '#2a2030', 'body', .01, 6, 'leather')
    # Bart in Strähnen, lang und zerzaust
    for i in range(13):
        a = (i / 12 - .5) * 1.9; ln = .75 + .35 * Co(a * 1.3)
        m.horn([(S(a) * .15, H - .13, .45 + Co(a) * .05), (S(a) * .18, H - .4, .48), (S(a) * .14 + S(i) * .03, H - .4 - ln * .5, .44), (S(a) * .08, H - .45 - ln * .7, .38)], .05, '#e4e2da', 'jaw', .006, 7, 'hair', flat=.55)
    # Hut: breite Krempe, krummer Spitz mit Knick, Band mit Schnalle, Flicken
    m.ell((0, H + .17, .3), (.44, .04, .4), rb2, 'head', L='brocade', k=.03); m.cap((0, H + .16, .3), (.02, H + .55, .22), .28, .2, rb2, 'head', L='brocade', k=.03)
    m.cap((.02, H + .55, .22), (.12, H + .85, .08), .2, .1, rb2, 'head', L='brocade', k=.03); m.cap((.12, H + .85, .08), (.42, H + .95, -.15), .1, .02, rb2, 'head', L='brocade', k=.02)
    m.cap((0, H + .2, .3), (0, H + .28, .29), .3, .29, '#5a4a6a', 'head', L='leather', k=.01); m.box((0, H + .24, .6), (.07, .055, .015), .008, gd, 'head', L='plain', m=.9, ro=.25)
    m.box((-.12, H + .45, .45), (.07, .06, .01), .01, '#5a5068', 'head', L='cloth')
    m.ball((.42, H + .95, -.15), .05, tr, 'head', L='plain', ro=.05)
    # Laternenstab: knorriger Stab, Messingkäfig, grauviolette Flamme
    m.cap((-.6, .05, .52), (-.62, 1.4, .52), .045, .04, '#4a3a2a', 'ar2', L='leather'); m.cap((-.62, 1.4, .52), (-.58, 2.1, .54), .04, .035, '#4a3a2a', 'ar2', L='leather')
    m.horn([(-.58, 2.1, .54), (-.48, 2.3, .56), (-.36, 2.32, .58), (-.32, 2.24, .58)], .035, '#4a3a2a', 'ar2', .02, 8, 'leather')
    m.cap((-.32, 2.22, .58), (-.32, 2.12, .58), .01, .01, '#8a7a5a', 'ar2', L='plain', m=.8)
    m.ell((-.32, 1.98, .58), (.1, .13, .1), tr, 'ar2', L='plain', m=-.9, ro=.05)
    for a in range(4): q = a * PI / 2 + .4; m.cap((-.32 + S(q) * .11, 2.11, .58 + Co(q) * .11), (-.32 + S(q) * .11, 1.85, .58 + Co(q) * .11), .012, .012, '#b89a4a', 'ar2', L='plain', m=.9, ro=.3)
    m.cap((-.32, 2.11, .58), (-.32, 2.15, .58), .13, .04, '#b89a4a', 'ar2', L='plain', m=.9, ro=.3); m.cap((-.32, 1.85, .58), (-.32, 1.82, .58), .12, .12, '#b89a4a', 'ar2', L='plain', m=.9, ro=.3)
    m.build()

@mon
def brams():
    """Brams der Rammritter: stämmiger Widderritter in Plattenrüstung, Widderhelm mit Sehschlitz, Hauer, Kettenhemd, Umhang, Rammfäuste."""
    m = Mon('brams', 'biped', .02, .06, rough=.002); m.meta['size'] = 2.2; m.meta['uv'] = 2
    st, st2, fur, cl, gd, sk = '#a8b4c4', '#6a7486', '#6a4a32', '#8a2a4a', '#d8a848', '#9a8a6a'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, 1.0, 0)); m.bone('head', 'body', (0, 1.75, .18)); m.bone('jaw', 'head', (0, 1.6, .38))
    # Rumpf: Kettenhemd, Brustpanzer mit Wappen, Gürtel, Schurz
    m.ell((0, 1.15, 0), (.55, .58, .45), '#5a6070', 'body', L='mail', ro=.6); m.ell((0, 1.28, .12), (.5, .46, .38), st, 'body', L='plate', m=.85, ro=.3)
    m.ell((0, 1.32, .47), (.16, .2, .04), cl, 'body', L='cloth', k=.02); m.horn([(-.08, 1.42, .5), (0, 1.3, .52), (.08, 1.42, .5)], .03, gd, 'body', .02, 6, 'plain', m=.9, ro=.25)
    m.cap((-.56, .78, 0), (.56, .78, 0), .09, .09, '#4a3424', 'body', L='leather', k=.04); m.box((0, .78, .48), (.1, .08, .03), .02, gd, 'body', L='plain', m=.9, ro=.25)
    for i in range(7): a = (i / 6 - .5) * 2.6; m.box((S(a) * .5, .55, Co(a) * .4), (.11, .2, .03), .02, st2 if i % 2 else cl, 'body', rot=(0, a, 0), L='plate' if i % 2 else 'cloth', m=.7 if i % 2 else 0, ro=.4)
    # Umhang
    m.cap((0, 1.55, -.35), (0, .3, -.6), .5, .62, cl, 'body', L='cloth', ro=.9, k=.08); m.cap((-.5, 1.6, -.2), (.5, 1.6, -.2), .1, .1, gd, 'body', L='plain', m=.8, ro=.3, k=.04)
    # Kopf: Widderhelm, Sehschlitz mit Glutaugen, Schnauze mit Hauern, Bart
    H = 1.8
    m.ell((0, H, .2), (.32, .3, .32), st, 'head', L='plate', m=.85, ro=.28); m.cap((0, H - .05, .35), (0, H - .12, .58), .24, .2, st, 'head', L='plate', m=.85, ro=.28, k=.05)
    m.box((0, H + .02, .5), (.22, .025, .1), .01, '#1a1418', 'head', L='plain', ro=.9); m.horn([(0, H + .32, .3), (0, H + .2, .62)], .04, gd, 'head', .02, 6, 'plain', m=.9, ro=.25)
    m.ell((0, H - .2, .52), (.2, .12, .14), fur, 'jaw', L='hair', k=.04); m.ball((0, H - .14, .7), .05, '#2a1a18', 'jaw')
    for g, sd in ((1, 'l'), (-1, 'r')):
        m.eye((g * .1, H + .02, .58), .035, '#ff8a3a', 'head', (g * .2, 0, 1), glow=True)
        m.horn([(g * .18, H + .18, .16), (g * .42, H + .3, .0), (g * .55, H + .05, -.1), (g * .5, H - .2, .08), (g * .36, H - .22, .26), (g * .34, H - .05, .32)], .11, '#d8c8a0', 'head', .03, 12, 'plain', ro=.5, ridge=.12)
        m.horn([(g * .12, H - .22, .62), (g * .2, H - .12, .7), (g * .22, H + .02, .66)], .035, '#fff4d8', 'jaw', .008, 7)
        # Schulterpanzer mit Nieten
        m.ell((g * .6, 1.6, .02), (.32, .22, .3), st, 'body', L='plate', m=.85, ro=.3, k=.03); m.ell((g * .62, 1.52, .02), (.3, .12, .28), st2, 'body', L='plate', m=.85, ro=.35, k=.02)
        for k in range(3): m.ball((g * (.48 + k * .12), 1.78 - k * .03, .25), .035, gd, 'body', m=.9)
        m.bone('a' + sd + '1', 'body', (g * .66, 1.5, .02)); m.bone('a' + sd + '2', 'a' + sd + '1', (g * .82, 1.05, .1))
        m.cap((g * .66, 1.5, .02), (g * .82, 1.05, .1), .18, .16, '#5a6070', 'a' + sd + '1', L='mail'); m.cap((g * .82, 1.05, .1), (g * .86, .72, .28), .17, .2, st, 'a' + sd + '2', L='plate', m=.85, ro=.3)
        m.ell((g * .87, .62, .34), (.2, .19, .21), st2, 'a' + sd + '2', L='plate', m=.9, ro=.3, k=.03)
        for k in (-1, 0, 1): m.horn([(g * (.87 + k * .08), .74, .5), (g * (.87 + k * .09), .76, .6)], .045, '#e8e8f0', 'a' + sd + '2', .01, 6, 'plain', m=.9, ro=.2)
        m.bone('l' + sd + '1', 'body', (g * .26, .72, 0)); m.bone('l' + sd + '2', 'l' + sd + '1', (g * .3, .38, .06))
        m.cap((g * .26, .74, 0), (g * .3, .38, .06), .2, .17, '#4a4a5a', 'l' + sd + '1', L='mail'); m.cap((g * .3, .38, .06), (g * .3, .1, .02), .17, .16, st, 'l' + sd + '2', L='plate', m=.85, ro=.3)
        m.ell((g * .3, .07, .14), (.17, .09, .26), st2, 'l' + sd + '2', L='plate', m=.85, ro=.35); m.ell((g * .3, .42, .2), (.11, .1, .07), st, 'l' + sd + '2', L='plate', m=.9, ro=.25)
    m.build()

@mon
def knolle():
    """Die Knollenkönigin: riesige Pilzknolle mit Fliegenpilz-Hut, Goldkrone, Blätterkragen, Warzen und Wurzelfüßen."""
    m = Mon('knolle', 'hop', .02, .06, rough=.004, grain=2); m.meta['size'] = 1.8; m.meta['uv'] = 2
    sk, sk2, cap, dot, lf, gd = '#c8a070', '#a07a50', '#c83a5a', '#fff0e0', '#6a9a3a', '#ffc83a'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .7, 0)); m.bone('neck', 'body', (0, 1.05, .05)); m.bone('head', 'neck', (0, 1.4, .05)); m.bone('jaw', 'head', (0, 1.0, .45))
    m.ell((0, .75, 0), (.72, .68, .66), sk, 'body', L='leather', ro=.85); m.ell((0, .7, .3), (.5, .45, .35), '#e0c098', 'body', L='leather', k=.08)
    for i in range(16): a = i * 2.4; y = .4 + (i % 5) * .15; r = .7 * (1 - ((y - .75) / .7) ** 2) ** .5; m.ball((S(a) * r, y, Co(a) * r), .04 + (i % 3) * .015, sk2, 'body')
    # Gesicht: grimmige Augen mit schweren Lidern, breiter Mund mit Zähnen
    for g, sd in ((1, 'l'), (-1, 'r')):
        m.eye((g * .2, 1.05, .6), .085, '#c8ff6a', 'body', (g * .25, 0, 1), glow=True, slit=True)
        m.horn([(g * .06, 1.18, .66), (g * .2, 1.2, .66), (g * .32, 1.14, .6)], .05, sk2, 'body', .02, 7, 'leather', flat=.5)
        m.ell((g * .4, .82, .45), (.1, .06, .05), '#e88a7a', 'body', L='plain', k=.04)
        for k in range(3): m.cap((g * (.35 + k * .12), .12, .3 - k * .2), (g * (.42 + k * .14), .0, .38 - k * .2), .09, .05, sk2, 'body', L='leather', k=.04)
        m.cap((g * .6, .85, .1), (g * .95, .55, .3), .1, .06, sk, 'body', L='leather', k=.05); m.ell((g * .98, .5, .32), (.09, .08, .09), sk2, 'body', L='leather')
    m.ell((0, .82, .62), (.32, .1, .08), '#4a1424', 'jaw', cut=True, k=-.01)
    for k in range(-3, 4): m.horn([(k * .08, .89, .62), (k * .085, .82, .64)], .03, '#fff4d0', 'jaw', .01, 5)
    # Blätterkragen, Fliegenpilz-Hut, Krone
    for i in range(12): a = i / 12 * PI * 2; m.horn([(S(a) * .45, 1.25, Co(a) * .42), (S(a) * .8, 1.22, Co(a) * .75), (S(a) * .95, 1.12, Co(a) * .9)], .1, lf, 'neck', .01, 6, 'leather', flat=.25)
    m.cap((0, 1.25, .02), (0, 1.32, .02), .3, .3, '#efe4d0', 'neck', L='leather', k=.03)
    m.ell((0, 1.48, .02), (.95, .38, .92), cap, 'head', L='leather', ro=.45, k=.04); m.ell((0, 1.33, .02), (.9, .07, .86), '#f0e0c8', 'head', L='leather', k=.03)
    for i in range(14): a = i * 2.39; t = .35 + (i % 4) * .17; m.ell((S(a) * .9 * t ** .7, 1.48 + .38 * (1 - t * t) ** .5, Co(a) * .88 * t ** .7), (.09, .05, .09), dot, 'head', L='plain', ro=.6, k=.01)
    m.cap((0, 1.82, .02), (0, 1.98, .02), .3, .32, gd, 'head', L='plain', m=.95, ro=.22, k=.02)
    for i in range(7): a = i / 7 * PI * 2; m.horn([(S(a) * .3, 1.96, Co(a) * .3 + .02), (S(a) * .34, 2.16, Co(a) * .34 + .02)], .06, gd, 'head', .015, 6, 'plain', m=.95, ro=.22); m.ball((S(a) * .34, 2.18, Co(a) * .34 + .02), .04, ['#ff4a6a', '#6ad8ff', '#a8ff6a'][i % 3], 'head', ro=.05)
    m.build()

@mon
def golem():
    """Steingolem: behauene Runenblöcke mit Moos, leuchtendem Kern und Kristallen."""
    m = Mon('golem', 'biped', .02, .05, rough=.006, grain=2); m.meta['size'] = 1.9; m.meta['uv'] = 2
    st, st2, mo, gl = '#8a8478', '#6a6458', '#5a8a3a', '#6ad8ff'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .9, 0)); m.bone('head', 'body', (0, 1.55, .1)); m.bone('jaw', 'head', (0, 1.45, .3))
    m.box((0, 1.15, 0), (.5, .42, .36), .1, st, 'body', L='plain', ro=.85); m.box((0, .72, 0), (.38, .18, .28), .08, st2, 'body', L='plain', ro=.9)
    m.ball((0, 1.2, .34), .12, gl, 'body', ro=.1)
    for k in range(5): a = k * 1.3; m.box((S(a) * .3, 1.0 + (k % 3) * .2, .36), (.05, .015, .01), .005, gl, 'body', L='plain')
    m.ell((0, 1.58, -.05), (.62, .1, .38), mo, 'body', L='hair', k=.08)
    for i in range(6): a = (i / 5 - .5) * 2; m.horn([(S(a) * .4, 1.55, -.15 + Co(a) * .1), (S(a) * .5, 1.85 + (i % 2) * .15, -.25)], .07, '#a8e8ff', 'body', .01, 5, 'plain', ro=.05)
    m.box((0, 1.75, .12), (.22, .2, .2), .06, st, 'head', L='plain', ro=.85); m.box((0, 1.9, .1), (.26, .04, .22), .02, mo, 'head', L='hair')
    for g in (1, -1): m.eye((g * .09, 1.78, .32), .04, gl, 'head', (g * .2, 0, 1), glow=True)
    m.box((0, 1.62, .3), (.12, .03, .04), .01, '#2a2a30', 'jaw', L='plain')
    for g, sd in ((1, 'l'), (-1, 'r')):
        m.bone('a' + sd + '1', 'body', (g * .62, 1.35, 0)); m.bone('a' + sd + '2', 'a' + sd + '1', (g * .72, .9, .08))
        m.box((g * .66, 1.42, 0), (.2, .2, .2), .07, st2, 'a' + sd + '1', L='plain', ro=.9); m.ell((g * .66, 1.6, 0), (.2, .07, .18), mo, 'a' + sd + '1', L='hair', k=.05)
        m.box((g * .7, 1.1, .04), (.14, .2, .14), .06, st, 'a' + sd + '1', L='plain', ro=.85)
        m.box((g * .74, .7, .1), (.22, .22, .22), .08, st2, 'a' + sd + '2', L='plain', ro=.9)
        m.bone('l' + sd + '1', 'body', (g * .25, .6, 0)); m.bone('l' + sd + '2', 'l' + sd + '1', (g * .27, .3, .02))
        m.box((g * .26, .42, 0), (.15, .18, .15), .06, st, 'l' + sd + '1', L='plain', ro=.85); m.box((g * .27, .12, .06), (.18, .12, .22), .05, st2, 'l' + sd + '2', L='plain', ro=.9)
    m.build()

@mon
def shroom():
    """Hutpilzling: Pilzwicht mit gepunktetem Hut, dickem Stiel, Gesicht, Ärmchen und Wurzelfüßen."""
    m = Mon('shroom', 'hop', .012, .04, rough=.003, grain=2); m.meta['size'] = .9; m.meta['uv'] = 2.2
    cp, st, dt = '#d84a3a', '#f0e4cc', '#fff8ec'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .3, 0)); m.bone('head', 'body', (0, .62, 0)); m.bone('jaw', 'body', (0, .38, .22))
    m.cap((0, .12, 0), (0, .55, 0), .26, .2, st, 'body', L='leather', ro=.8, k=.05); m.ell((0, .5, 0), (.26, .06, .26), '#e0d0b0', 'body', L='leather', k=.04)
    for g, sd in ((1, 'l'), (-1, 'r')):
        m.eye((g * .085, .42, .2), .05, '#3a2a1a', 'body', (g * .2, 0, 1))
        m.horn([(g * .04, .5, .23), (g * .13, .51, .21)], .015, '#8a6a4a', 'body', .01, 5)
        m.ell((g * .15, .34, .18), (.04, .025, .02), '#ff9a8a', 'body', L='plain')
        m.cap((g * .2, .32, 0), (g * .34, .2, .06), .05, .035, st, 'body', L='leather', k=.03)
        for k in range(2): m.cap((g * .12, .08, .04 - k * .12), (g * (.2 + k * .04), 0, .1 - k * .2), .06, .03, '#c8b490', 'body', L='leather', k=.03)
    m.ell((0, .3, .22), (.07, .035, .03), '#5a2a2a', 'jaw', cut=True, k=-.005)
    m.ell((0, .7, 0), (.5, .22, .5), cp, 'head', L='leather', ro=.4, k=.04); m.ell((0, .6, 0), (.48, .05, .48), '#f4e0c8', 'head', L='leather', k=.03)
    for i in range(9): a = i * 2.39; t = .3 + (i % 3) * .22; m.ell((S(a) * .46 * t, .7 + .22 * (1 - t * t) ** .5, Co(a) * .46 * t), (.065, .03, .065), dt, 'head', L='plain', ro=.6, k=.01)
    m.build()

def hand(m, c, g, b, sk, s=1.0, halb=None, griff=False, lage='vor'):
    """Trickfilm-Hand am Ende des Unterarms: Handteller, vier einzelne Finger, Daumen nach innen. griff = Faust um einen Stab, halb = Farbe fingerloser Handschuhe"""
    c = np.array(c, float); A_, N_, F_ = {'vor': ((-g, 0, 0), (0, 1, 0), (0, 0, 1)), 'hang': ((-g * .25, .12, .96), (g * .97, 0, .25), (0, -.99, .12)), 'halt': ((g, 0, 0), (0, -1, 0), (0, 0, 1))}[lage]
    P = lambda a, u, v: tuple(c + (a * np.array(A_) + u * np.array(N_) + v * np.array(F_)) * s); hc = halb or sk; L = 'leather' if halb else 'plain'
    m.cap(P(0, .004, -.05), P(0, 0, 0), .03 * s, .034 * s, hc, b, k=.01, L=L, ro=.55); m.ell(P(0, 0, .022), tuple(np.array((.05, .027, .042) if lage != 'hang' else (.028, .044, .05)) * s), hc, b, k=.01, L=L, ro=.55)
    for k in range(4):
        a = (k - 1.5) * .0245; l = (.88, 1, .96, .78)[3 - k]; t = .0135 if k else .012; Q = [P(a, .004, .045), P(a * 1.12, .006, .045 + .032 * l), P(a * 1.16, -.012, .045 + .058 * l), P(a * 1.14, -.034, .045 + .066 * l)] if not griff else [P(a, .004, .045), P(a, .004, .07), P(a, -.026, .078), P(a, -.04, .054), P(a, -.034, .034)]
        m.horn(Q, t * s * 1.08, sk, b, t * s * .86, 9, 'plain', ro=.5); m.ball(Q[-1], t * s * .9, sk, b, L='plain', ro=.5, n=8); m.ball(Q[0], t * s * 1.12, hc, b, L=L, ro=.5, n=8)
    Q = [P(.036, .0, .0), P(.066, .004, .022), P(.074, -.004, .05)] if not griff else [P(.036, .0, .0), P(.06, -.016, .03), P(.04, -.034, .062)]
    m.horn(Q, .0185 * s, sk, b, .0135 * s, 9, 'plain', ro=.5); m.ball(Q[-1], .014 * s, sk, b, L='plain', ro=.5, n=8)

@mon
def nadim():
    """Nadim, der Weltenzeichner: Erfinder von AERU als Trickfigur nach seinem Figurenbogen. Lockenkopf mit kurzen Seiten, Vollbart, schwarze Steppjacke mit Kapuze, Cargohose, Umhängetasche, helle Stiefel-Turnschuhe, Skizzenbuch und leuchtender Sternenstift."""
    m = Mon('nadim', 'biped', .0115, .035, rough=.0012); m.weich = .004; m.meta['size'] = 1.5; m.meta['uv'] = 2.4; U = .09
    sk, hr, hr2, jk, jk2, hd, sh, gu = '#e6ab7e', '#140c09', '#180f0b', '#23242b', '#33353f', '#2b2c34', '#f2eee4', '#3e4048'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .68 + U, 0)); m.bone('head', 'body', (0, 1.2 + U, .01)); m.bone('jaw', 'head', (0, 1.27 + U, .1)); Cl = dict(L='cloth', ro=.6)
    # Steppjacke offen über schwarzem Shirt: Wülste, Reißverschlüsse, Bündchen, weißer Hemdsaum
    for i, (y, rx, rz) in enumerate([(.65, .195, .145), (.745, .212, .16), (.84, .225, .168), (.935, .234, .17), (1.03, .23, .165)]): m.ell((0, y + U, -.005), (rx, .075, rz), jk2 if i % 2 else jk, 'body', k=.02, **Cl)
    m.cap((0, .62 + U, .1), (0, 1.1 + U, .1), .078, .07, '#111116', 'body', k=.004, **Cl); m.ell((0, .565 + U, 0), (.172, .022, .128), '#e8e4dc', 'body', k=.008, **Cl); m.ell((0, .592 + U, -.004), (.192, .034, .145), '#18191e', 'body', k=.01, **Cl)
    for g in (1, -1): m.horn([(g * .078, .6 + U, .158), (g * .084, .8 + U, .178), (g * .086, .96 + U, .182), (g * .078, 1.1 + U, .14)], .009, '#a8aeba', 'body', .009, 6, m=.9, ro=.25); m.horn([(g * .04, 1.12 + U, .15), (g * .045, 1.04 + U, .178), (g * .04, .96 + U, .184)], .007, '#4a4c56', 'body', .007, 6)
    m.box((.135, .98 + U, .15), (.022, .028, .006), .004, '#d8cfae', 'body', rot=(0, .5, 0), L='plain', k=0)
    m.cap((-.13, 1.1 + U, -.01), (.13, 1.1 + U, -.01), .068, .068, jk, 'body', k=.03, **Cl)
    for i in range(13): a = (i / 12 - .5) * 5.0 + PI; m.ell((S(a) * .125, 1.135 + U + .022 * Co(a - PI), Co(a) * .115 + .01), (.05, .047, .05), hd, 'body', k=.018, **Cl)
    m.ell((0, 1.1 + U, -.155), (.135, .105, .07), hd, 'body', k=.03, **Cl); m.ell((0, 1.1 + U, -.165), (.085, .06, .065), '#1a1b20', 'body', k=.01, **Cl)
    # Kopf
    H = 1.4 + U; m.cap((0, 1.1 + U, .01), (0, 1.25 + U, .01), .066, .066, sk, 'body', L='plain', k=.02)
    m.ell((0, H, .02), (.158, .18, .158), sk, 'head', L='plain', ro=.55); m.ell((0, H - .1, .052), (.122, .1, .112), sk, 'head', L='plain', ro=.55, k=.04); m.cap((0, H + .035, .168), (0, H - .03, .206), .017, .027, sk, 'head', L='plain', ro=.5, k=.022)
    for g in (1, -1): m.ell((g * .016, H - .038, .196), (.016, .013, .015), sk, 'head', L='plain', k=.012)
    # Vollbart: kantig, Schnurrbart, Koteletten bis ins kurze Seitenhaar
    m.ell((0, H - .142, .066), (.145, .092, .13), hr, 'jaw', L='hair', ro=.85, k=.006); m.box((0, H - .2, .105), (.07, .032, .055), .028, hr, 'jaw', L='hair', ro=.85, k=.02); m.ell((0, H - .062, .148), (.046, .012, .05), sk, 'head', L='plain', k=.008)
    for g in (1, -1): m.cap((0, H - .072, .19), (g * .075, H - .108, .165), .02, .018, hr, 'head', L='hair', k=.008); m.cap((g * .132, H - .1, .045), (g * .152, H + .05, .012), .042, .03, hr, 'head', L='hair', k=.006)
    m.horn([(-.036, H - .1, .192), (-.016, H - .11, .2), (.016, H - .11, .2), (.036, H - .098, .192)], .01, '#c8705c', 'head', .01, 7)
    m.ell((0, H + .045, -.03), (.168, .135, .15), hr2, 'head', L='hair', ro=.9, k=.008)
    for g, sd in ((1, 'l'), (-1, 'r')):
        m.ell((g * .066, H + .058, .146), (.046, .02, .036), sk, 'head', L='plain', k=.01); m.eye((g * .066, H + .024, .146), .037, '#6a4020', 'head', (g * .2, .0, 1)); m.horn([(g * .018, H + .072, .178), (g * .062, H + .094, .17), (g * .116, H + .07, .138)], .02, hr, 'head', .007, 7, 'hair', flat=.6); m.horn([(g * .028, H + .05, .18), (g * .066, H + .066, .182), (g * .106, H + .04, .156)], .012, lerpc(sk, '#6a3a20', .25), 'head', .006, 6, flat=.6)
        m.ell((g * .165, H, .0), (.024, .045, .03), sk, 'head', L='plain', k=.012); m.ball((g * .184, H - .004, .02), .014, '#ffffff', 'head', ro=.15); m.cap((g * .186, H - .01, .026), (g * .182, H - .052, .034), .0065, .0055, '#ffffff', 'head', L='plain', ro=.2, k=0)
        # Arme: wulstige Ärmel, Bündchen, Hände
        a1, a2 = 'a' + sd + '1', 'a' + sd + '2'; m.bone(a1, 'body', (g * .2, 1.06 + U, 0)); m.bone(a2, a1, (g * .31, .84 + U, .04)); A, B, Cc = V((g * .205, 1.05 + U, 0)), V((g * .31, .84 + U, .04)), V((g * .25, .7 + U, .22))
        for k in range(4): m.ell(lerp(A, B, k / 3), (.078 - .003 * k, .062, .077), jk2 if k % 2 else jk, a1, k=.018, **Cl)
        for k in range(1, 4): m.ell(lerp(B, Cc, k / 3.3), (.064, .06, .062), jk2 if k % 2 else jk, a2, k=.018, **Cl)
        m.ell((g * .247, .69 + U, .232), (.045, .045, .032), '#18191e', a2, k=.008, **Cl); hand(m, (g * .24, .682 + U, .285), g, a2, sk, 1.12, griff=g < 0, lage='halt' if g > 0 else 'vor')
        # Cargohose: weit, Falten, aufgesetzte Taschen mit Riemen, Bündchen
        b1, b2 = 'l' + sd + '1', 'l' + sd + '2'; m.bone(b1, 'body', (g * .09, .64, 0)); m.bone(b2, b1, (g * .105, .37, .02))
        m.cap((g * .088, .64, 0), (g * .108, .38, .02), .102, .088, jk, b1, L='cloth', ro=.85, k=.02); m.cap((g * .108, .38, .02), (g * .108, .19, .0), .086, .08, jk, b2, L='cloth', ro=.85, k=.02); m.ell((g * .108, .165, .0), (.088, .045, .088), jk2, b2, L='cloth', ro=.85, k=.012); m.ell((g * .106, .385, .03), (.09, .03, .088), jk2, b2, L='cloth', ro=.85, k=.014); m.ell((g * .106, .125, .0), (.064, .025, .066), '#18191e', b2, k=.006, **Cl)
        m.box((g * .198, .47, .01), (.026, .075, .062), .014, gu, b1, rot=(0, 0, g * .08), L='cloth', ro=.8, k=.004); m.box((g * .207, .53, .01), (.028, .024, .068), .01, jk2, b1, rot=(0, 0, g * .08), L='cloth', ro=.8, k=.002); m.box((g * .228, .515, .01), (.006, .008, .012), .002, '#9aa0ac', b1, L='plain', m=.8, ro=.3, k=0); m.cap((g * .2, .4, .02), (g * .196, .27, .03), .012, .012, gu, b2, L='leather', k=.002); m.box((g * .205, .34, .024), (.008, .016, .014), .003, '#8a909c', b2, L='plain', m=.8, ro=.3, k=0)
        # Hohe helle Turnschuhe
        m.ell((g * .107, .09, .0), (.066, .062, .078), sh, b2, L='leather', ro=.5, k=.012); m.ell((g * .107, .062, .085), (.07, .05, .1), sh, b2, L='leather', ro=.5, k=.02); m.box((g * .107, .03, .045), (.07, .028, .13), .024, '#d8cdb8', b2, L='plain', k=.012); m.box((g * .107, .128, .068), (.034, .03, .012), .008, '#ffffff', b2, rot=(-.5, 0, 0), L='cloth', k=.003)
        for k in range(4): m.cap((g * .107 - .03, .125 - k * .014, .075 + k * .024), (g * .107 + .03, .125 - k * .014, .075 + k * .024), .0065, .0065, '#c8bda8', b2, L='plain', k=.002)
    # Locken: oben dichte Ringellocken, fallen in die Stirn; Seiten und Nacken kurz
    for i in range(150):
        u = (i + .5) / 150; fy = 1 - u * .98; a = i * 2.39996; q = math.sqrt(max(0, 1 - fy * fy)); x, z = S(a) * q, Co(a) * q; lk = '#1c110c' if i % 3 else '#38231a'
        if z > .5 and fy < .3: continue
        R = .19 + .022 * S(i * 1.7); p = (x * R * .9, H + .075 + fy * .17, z * R * .88 - .006); r = .034 * (.85 + .35 * ((i * .618) % 1)); w = i * 1.3
        m.horn([(p[0] + r * S(w + t * 1.25), p[1] + r * .55 * Co(w + t * 1.25) + t * .004, p[2] + r * Co(w + t * 1.25)) for t in range(5)], .0165, lk, 'head', .011, 6, 'hair', ro=.5)
        m.ball(p, r * .95, lk, 'head', ro=.6, L='hair', n=6)
    for i in range(17):
        a = (i / 16 - .5) * 2.0; p = (S(a) * .155, H + .14 + .02 * S(i * 1.9), Co(a) * .148 + .022); r = .026 + .005 * S(i * 3.1); w = i * 2.1; lk = '#1c110c' if i % 3 else '#38231a'
        m.horn([(p[0] + r * S(w + t * 1.3), p[1] + r * Co(w + t * 1.3), p[2] + .01) for t in range(5)], .015, lk, 'head', .01, 6, 'hair', ro=.5); m.ball(p, r * .8, lk, 'head', ro=.6, L='hair', n=6)
    # Umhängetasche mit Gurt und Schnallen, Skizzenbuch mit Stern, leuchtender Stift im Lichtring
    m.horn([(-.15, 1.15 + U, .03), (-.13, 1.06 + U, .15), (-.02, .93 + U, .2), (.13, .76 + U, .19), (.23, .64 + U, .09), (.27, .6 + U, .0)], .022, '#4c4e59', 'body', .022, 8, 'leather', ro=.5, flat=.5); m.horn([(-.15, 1.15 + U, .03), (-.13, 1.08 + U, -.17), (.02, .92 + U, -.215), (.16, .74 + U, -.17), (.27, .6 + U, -.05)], .022, '#4c4e59', 'body', .022, 8, 'leather', ro=.5, flat=.5)
    for p in ((.045, .852 + U, .196), (-.06, .98 + U, .18)): m.box(p, (.024, .018, .008), .003, '#b8bcc6', 'body', rot=(0, 0, -.85), L='plain', m=.9, ro=.25, k=0)
    m.box((.262, .55 + U, -.03), (.052, .095, .13), .03, '#2c2d35', 'body', L='leather', ro=.5, k=.008); m.box((.3, .58 + U, -.03), (.022, .07, .134), .016, '#3a3c46', 'body', L='leather', ro=.45, k=.003); m.box((.324, .525 + U, -.03), (.006, .018, .016), .003, '#b8bcc6', 'body', L='plain', m=.9, ro=.25, k=0)
    m.box((.2, .73 + U, .345), (.12, .012, .09), .006, '#22242c', 'al2', rot=(-.5, 0, 0), L='leather', k=0); m.box((.2, .742 + U, .351), (.11, .008, .08), .004, '#fff6e0', 'al2', rot=(-.5, 0, 0), L='plain', k=0); m.crystal((.2, .753 + U, .352), (0, 1, .5), .012, .034, '#3ad8ff', 'al2', m=-.8, n=5)
    m.cap((-.235, .66 + U, .33), (-.2, .9 + U, .42), .013, .013, '#30323c', 'ar2', L='plain', m=.6, ro=.3, k=0); m.cap((-.212, .82 + U, .39), (-.2, .9 + U, .42), .017, .017, '#ffc83a', 'ar2', L='plain', m=.8, ro=.25, k=0); m.crystal((-.197, .92 + U, .428), (.15, 1, .35), .1, .028, '#8af0ff', 'ar2', m=-.8, n=5); ringe(m, (-.19, .965 + U, .445), (.0, .3, 1), .062, .007, '#5ae0ff', 'ar2', m=-.9)
    hz = V((0, 1.2 + U, .01)); K = 1.14; hb = {m.bi['head'], m.bi['jaw']}; up = lambda p: np.array(hz) + (np.array(p) - np.array(hz)) * K
    for i, q in enumerate(m.pr):
        if q[5] in hb: q = list(q); q[1] = up(q[1]); q[2] = up(q[2]) if q[0] == 'c' else q[2] * K; q[3] = tuple(x * K for x in q[3]) if q[0] == 'c' else (q[3][0], q[3][1] * K) if q[0] == 'b' else q[3]; m.pr[i] = tuple(q)
    for i, q in enumerate(m.ex):
        if q[3] in ('head', 'jaw'): q = list(q); q[0] = up(q[0]); m.ex[i] = tuple(q)
    m.build()

def drache(id, sk, dk, be, hn, wg, ey, dick=1.0, hoerner='hoch', schwanz='quaste', fluff=None, rumpf=None, size=.9, sp=1.0, punkte=None):
    """Junge Gefährtendrachen im Bau von Aeru (Art hero → wird als quad bewegt), aber mit eigener Gestalt: Hörner, Schwanz, Fell, Panzer."""
    m = Mon(id, 'quad', .0135, .045, rough=.001); m.meta['size'] = size; m.meta['uv'] = 2.6; Y = .36; D = dick; Lc = dict(L='scale', m=.04, ro=.42)
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, Y, 0)); m.bone('neck', 'body', (0, Y + .08, .2)); m.bone('head', 'neck', (0, Y + .3, .36)); m.bone('jaw', 'head', (0, Y + .25, .47))
    m.bone('tail1', 'body', (0, Y, -.24)); m.bone('tail2', 'tail1', (0, Y - .07, -.52)); m.bone('tail3', 'tail2', (0, Y - .1, -.8)); m.bone('wl', 'body', (.1 * D, Y + .13, .04)); m.bone('wr', 'body', (-.1 * D, Y + .13, .04))
    m.ell((0, Y + .04, .07), (.165 * D, .155 * D, .25), sk, 'body', **Lc); m.ell((0, Y + .01, -.13), (.145 * D, .145 * D, .2), sk, 'body', **Lc); m.ell((0, Y - .05 * D, .03), (.12 * D, .09 * D, .27), be, 'body', L='plain', ro=.55)
    m.cap((0, Y + .08, .17), (0, Y + .27, .33), .1 * D, .082 * D, sk, 'neck', **Lc); m.cap((0, Y + .04, .19), (0, Y + .22, .37), .07 * D, .056 * D, be, 'neck', L='plain', ro=.55)
    H = Y + .35; W = 1 + (D - 1) * .5
    m.ell((0, H, .38), (.16 * W, .145, .15), sk, 'head', **Lc); m.cap((0, H - .035, .46), (0, H - .065, .585), .105 * W, .084 * W, sk, 'head', k=.05, **Lc); m.ell((0, H - .125, .5), (.084 * W, .035, .095), be, 'jaw', k=.02, L='plain', ro=.55); m.ell((0, H - .095, .515), (.074 * W, .02, .077), '#5a1a30', 'head', cut=True, k=-.01)
    for g, s in ((1, 'l'), (-1, 'r')):
        m.ell((g * .105 * W, H - .05, .43), (.064, .06, .062), sk, 'head', L='scale'); m.eye((g * .078 * W, H + .028, .49), .054, ey, 'head', (g * .46, .1, 1))
        m.horn([(g * .065 * W, H + .076, .5), (g * .094 * W, H + .088, .49), (g * .124 * W, H + .074, .462)], .02, dk, 'head', .01, 6, 'scale', flat=.45); m.horn([(g * .03, H - .035, .622), (g * .035, H - .031, .637)], .012, dk, 'head', .006, 5)
        if hoerner == 'widder': m.horn([(g * .08, H + .1, .36), (g * .18, H + .16, .26), (g * .25, H + .06, .2), (g * .23, H - .05, .28), (g * .17, H - .02, .34)], .05, hn, 'head', .008, 10, ridge=.1)
        elif hoerner == 'kurz': m.horn([(g * .11, H + .09, .4), (g * .17, H + .18, .4), (g * .15, H + .26, .44)], .055, hn, 'head', .003, 9, ridge=.08); m.horn([(0, H + .0, .59), (0, H + .05, .64), (0, H + .11, .66)], .034, hn, 'head', .006, 8)
        elif hoerner == 'mond': m.horn([(g * .07, H + .1, .34), (g * .12, H + .25, .2), (g * .09, H + .36, .02), (g * .03, H + .36, -.12)], .034, hn, 'head', .003, 9, m=-.2)
        if fluff:
            for i in range(5): a = i * .55; m.ell((g * (.14 + .03 * S(a * 2)) * W, H - .1 + .045 * i * .5, .34 - .035 * i), (.05, .055, .05), fluff, 'head', L='hair', ro=.9, k=.02)
            m.cap((g * .12, H + .05, .3), (g * .27, H + .0, .2), .035, .05, fluff, 'head', L='hair', ro=.9, k=.02); m.ell((g * .3, H - .03, .18), (.045, .07, .045), fluff, 'head', L='hair', ro=.9, k=.02)
        else: m.wing((g * .12, H - .01, .33), [(g * .2, H + .09, .26), (g * .28, H + .0, .2), (g * .22, H - .09, .25)], wg, 'head', sk, .12)
        m.wing((g * .1 * D, Y + .14, .04), [(g * .22 * D, Y + .33 * sp, .03), (g * .5 * sp * D, Y + .38 * sp, -.08), (g * .58 * sp * D, Y + .18, -.24), (g * .4 * sp * D, Y + .05, -.26), (g * .16 * D, Y + .06, -.15)], wg, 'w' + s, hn, .16)
        if punkte:
            for i in range(9): z = .26 - i * .055; m.ball((g * (.13 + .02 * S(i * 2)) * D, Y + .1 + .035 * S(i * 1.9), z), .011 + .006 * ((i * .618) % 1), punkte, 'body', m=-.8, n=6)
            for i in range(4): m.ball((g * (.06 + .03 * i), H + .1 - .02 * i, .43 - .03 * i), .009, punkte, 'head', m=-.8, n=6)
    if fluff:
        for i in range(16): a = i / 16 * 2 * PI; m.ell((S(a) * .13 * D, Y + .12 + Co(a) * .1, .2 + .03 * Co(a * 2)), (.062, .062, .055), fluff, 'neck' if Co(a) > 0 else 'body', L='hair', ro=.9, k=.025)
        for i in range(3): m.ell((.03 * (i - 1), H + .14 + .03 * (i == 1), .38 - .02 * i), (.045, .06, .045), fluff, 'head', L='hair', ro=.9, k=.02)
    if rumpf:
        for i in range(5):
            z = .2 - i * .115; r = (.15 + .03 * S((i + .6) / 5 * PI)) * D; m.ell((0, Y + .1 * D, z), (r * .96, .115 * D, .085), rumpf, 'body', L='leather', ro=.6, k=.012)
            for x in (-.09, 0, .09): m.horn([(x * D, Y + .16 * D, z), (x * 1.15 * D, Y + .25 * D - abs(x) * .5, z - .02), (x * 1.2 * D, Y + .28 * D - abs(x) * .6, z - .05)], .03, hn, 'body', .005, 7)
    else:
        for i in range(10):
            t = i / 9; z = .3 - t * 1.05; y = H + .13 - t * .3 if z > .2 else Y + .17 * D - (.2 - z) * .2; b = 'head' if z > .27 else 'neck' if z > .16 else 'body' if z > -.24 else 'tail1' if z > -.52 else 'tail2'
            if fluff: m.ell((0, y + .01, z), (.035, .045, .05), fluff, b, L='hair', ro=.9, k=.02)
            else: m.horn([(0, y - .03, z + .02), (0, y + .07 * (1 - t * .5), z - .04), (0, y + .075 * (1 - t * .5), z - .1)], .026 * (1 - t * .4), hn, b, .003, 6, 'plain', flat=.35)
    m.cap((0, Y, -.24), (0, Y - .07, -.52), .11 * D, .07 * D, sk, 'tail1', **Lc); m.cap((0, Y - .07, -.52), (0, Y - .1, -.8), .07 * D, .043 * D, sk, 'tail2', **Lc); m.cap((0, Y - .1, -.8), (0, Y - .08, -1.0), .042 * D, .024 * D, sk, 'tail3', L='scale')
    if schwanz == 'wolke':
        for i in range(9): a = i * 2.4; m.ell((S(a) * .07, Y - .05 + Co(a) * .07, -1.02 - .012 * i), (.07, .07, .07), fluff, 'tail3', L='hair', ro=.9, k=.02)
    elif schwanz == 'keule':
        m.ell((0, Y - .07, -1.05), (.12, .11, .13), rumpf, 'tail3', L='leather', ro=.6, k=.02)
        for i in range(8): a = i / 8 * 2 * PI; m.horn([(S(a) * .09, Y - .07 + Co(a) * .08, -1.05), (S(a) * .16, Y - .07 + Co(a) * .15, -1.07), (S(a) * .2, Y - .07 + Co(a) * .19, -1.09)], .035, hn, 'tail3', .005, 7)
    elif schwanz == 'mond':
        m.horn([(.0, Y - .2, -1.1), (.0, Y - .14, -.97), (0, Y - .02, -.97), (0, Y + .1, -1.13)], .06, hn, 'tail3', .004, 9, m=-.5, flat=.35); m.ball((0, Y - .03, -1.13), .035, punkte, 'tail3', m=-.9, n=8)
    legs(m, Y - .04, .17, .1 * D, sk, .047 * D, '#fff3dc', dk); m.build()

@mon
def mira(): """Mira: Wolkendrachin mit Widderhörnern und Wattefell. Heilt die Gruppe."""; drache('mira', '#f28cb4', '#c8568c', '#fff0e2', '#ffe2a0', '#c8a0ff', '#3a9ae0', 1.04, 'widder', 'wolke', fluff='#fff6fa', size=.9, sp=.92)
@mon
def borka(): """Borka: kugelrunder Erddrache mit Rückenpanzer und Keulenschwanz. Schützt alle."""; drache('borka', '#8ab83e', '#4f7a24', '#f6e2a8', '#f0a23a', '#e0702a', '#b8621a', 1.34, 'kurz', 'keule', rumpf='#a8683a', size=1.0, sp=.72)
@mon
def sirrah(): """Sirrah: nachtblauer Sternendrache mit Mondhörnern und leuchtenden Sternsprossen. Blitzschnell."""; drache('sirrah', '#4a52c8', '#2a2c82', '#c8d4ff', '#ffe88a', '#7a4ae0', '#ffc83a', .9, 'mond', 'mond', size=.9, sp=1.2, punkte='#fff2a8')

def tier(id, f, fb, kl, kl2, ohr, schnauze, schw, kopf=None, ey='#5a3a1a', dick=1.0, maske=None, nase='#2a1a1e', size=1.1, extra=None, H=.98, L='hair'):
    """Tierische Freunde auf zwei Beinen: großer Kopf, große Augen, Kleidung, eigener Schweif. extra(m, H) setzt das Besondere drauf."""
    m = Mon(id, 'biped', .0115, .022, rough=.0015); m.meta['size'] = size; m.meta['uv'] = 2.4; D = dick; hx = dict(L=L, ro=.75)
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .45, 0)); m.bone('head', 'body', (0, .8, .03)); m.bone('jaw', 'head', (0, H - .09, .14)); m.bone('tail1', 'body', (0, .36, -.12 * D)); m.bone('tail2', 'tail1', (0, .34, -.36)); m.bone('tail3', 'tail2', (0, .46, -.56))
    m.ell((0, .58, 0), (.16 * D, .2, .14 * D), kl, 'body', L='cloth', ro=.85); m.ell((0, .42, .01), (.175 * D, .09, .155 * D), kl, 'body', L='cloth', k=.03); m.ell((0, .6, .09 * D), (.085 * D, .14, .06), fb, 'body', k=.02, **hx)
    for i in range(9): a = i / 9 * 2 * PI; m.ell((S(a) * .165 * D, .355, Co(a) * .145 * D + .01), (.05, .035, .04), kl2, 'body', L='cloth', k=.02)
    m.cap((-.16 * D, .47, .02), (.16 * D, .47, .02), .035, .035, '#6a4228', 'body', L='leather', k=.01); m.box((0, .47, .16 * D), (.036, .032, .01), .006, '#ffcf5a', 'body', L='plain', m=.9, ro=.25)
    m.ell((0, H, .05), (.2, .18, .175), f, 'head', **hx); m.ell((0, H - .06, .14), (.13, .09, .09), fb, 'head', k=.03, **hx); m.cap((0, H - .03, .17), (0, H - .05, .17 + schnauze), .085, .05, f if schnauze > .1 else fb, 'head', k=.035, **hx); m.ell((0, H - .085, .15 + schnauze * .7), (.055, .03, .05), fb, 'jaw', k=.02, **hx)
    m.cap((0, .7, 0), (0, H - .1, .03), .085, .08, f, 'body', k=.03, **hx)
    if nase: m.ball((0, H - .022, .222 + schnauze), (.032, .024, .022), nase, 'head', ro=.12); m.ell((0, H - .092, .175 + schnauze * .7), (.035, .01, .025), '#6a2030', 'head', cut=True, k=-.005)
    for g, sd in ((1, 'l'), (-1, 'r')):
        if maske: m.ell((g * .08, H + .025, .165), (.068, .06, .05), maske, 'head', k=.012, **hx)
        m.eye((g * .078, H + .035, .195), .05, ey, 'head', (g * .32, .05, 1)); m.horn([(g * .04, H + .105, .2), (g * .085, H + .122, .19), (g * .125, H + .1, .165)], .014, kopf or f, 'head', .006, 6, 'hair', flat=.5)
        if ohr == 'riesig': m.cap((g * .12, H + .12, .02), (g * .27, H + .4, -.02), .085, .018, f, 'head', k=.02, **hx); m.cap((g * .13, H + .15, .055), (g * .255, H + .35, .02), .05, .01, '#ffc8b8', 'head', L='plain', k=.01)
        elif ohr == 'rund': m.ell((g * .165, H + .15, .0), (.065, .065, .035), f, 'head', k=.015, **hx); m.ell((g * .165, H + .15, .028), (.04, .042, .02), fb, 'head', k=.008, **hx)
        elif ohr == 'klein': m.ell((g * .17, H + .1, .0), (.04, .04, .028), f, 'head', k=.015, **hx)
        elif ohr == 'feder': m.horn([(g * .1, H + .13, .08), (g * .18, H + .25, .04), (g * .25, H + .34, -.02)], .05, kopf or f, 'head', .005, 8, 'hair', flat=.5)
        m.bone('a' + sd + '1', 'body', (g * .15 * D, .7, .02)); m.bone('a' + sd + '2', 'a' + sd + '1', (g * .25 * D, .53, .07)); A = (g * .15 * D, .7, .02); B = (g * .25 * D, .53, .07); C = (g * .24 * D, .42, .17)
        m.cap(A, B, .052, .046, kl, 'a' + sd + '1', L='cloth'); m.ell(B, (.055, .05, .055), kl2, 'a' + sd + '1', L='cloth', k=.02); m.cap(B, C, .038, .034, f, 'a' + sd + '2', **hx); m.ell(C, (.045, .042, .047), fb if schnauze else f, 'a' + sd + '2', k=.02, **hx)
        for k in (-1, 0, 1): m.cap((C[0] + k * .022, C[1] - .015, C[2] + .03), (C[0] + k * .026, C[1] - .035, C[2] + .05), .013, .01, fb, 'a' + sd + '2', k=.006, **hx)
        m.bone('l' + sd + '1', 'body', (g * .085 * D, .36, 0)); m.bone('l' + sd + '2', 'l' + sd + '1', (g * .1 * D, .2, .03)); m.cap((g * .085 * D, .4, 0), (g * .1 * D, .2, .03), .068, .05, kl2, 'l' + sd + '1', L='cloth'); m.cap((g * .1 * D, .2, .03), (g * .1 * D, .06, 0), .044, .04, f, 'l' + sd + '2', **hx); m.ell((g * .1 * D, .045, .05), (.058, .042, .1), '#5a3a26' if ohr != 'feder' else '#f0a030', 'l' + sd + '2', L='leather', ro=.6)
    if schw:
        r, c1, c2, n = schw; P = lambda t: (S(t * 2.4) * .05, .36 - .12 * t + .42 * t * t, -.12 * D - .55 * t)
        for i in range(n): t0, t1 = i / n, (i + 1) / n; m.cap(P(t0), P(t1), r * (.5 + .7 * S(t0 * PI * .8)), r * (.5 + .7 * S(t1 * PI * .8)), c2 if i % 2 or (c1 == c2) else c1, 'tail1' if t0 < .35 else 'tail2' if t0 < .7 else 'tail3', k=.02, **hx)
    if extra: extra(m, H)
    hz, K, hb = np.array((0, .8, .03)), 1.34, {m.bi['head'], m.bi['jaw']}; up = lambda p: hz + (np.array(p) - hz) * K  # großer Trickfilm-Kopf
    for i, q in enumerate(m.pr):
        if q[5] in hb: q = list(q); q[1] = up(q[1]); q[2] = up(q[2]) if q[0] == 'c' else q[2] * K; q[3] = tuple(x * K for x in q[3]) if q[0] == 'c' else q[3]; m.pr[i] = tuple(q)
    for i, q in enumerate(m.ex):
        if q[3] in ('head', 'jaw'): q = list(q); q[0] = up(q[0]); m.ex[i] = tuple(q)
    m.build()

@mon
def safra():
    """Safra: Wüstenfüchsin und reisende Händlerin mit Turban, Edelsteinbrosche und riesigen Ohren."""
    def ex(m, H):
        for i in range(4): m.cap((-.15, H + .13 + i * .035, .07 - i * .01), (.15, H + .15 + i * .03, .07 - i * .01), .045, .045, '#8a3ac0' if i % 2 else '#a85ae0', 'head', L='cloth', k=.014)
        m.ell((0, H + .18, -.03), (.16, .1, .14), '#8a3ac0', 'head', L='cloth', k=.02); m.ball((0, H + .2, .125), .032, '#ffcf3a', 'head', m=.8, ro=.2); m.crystal((0, H + .2, .145), (0, .3, 1), .035, .026, '#4af0ff', 'head', m=-.7, n=6)
        m.cap((.1, H + .1, -.14), (.16, H - .2, -.2), .045, .025, '#a85ae0', 'head', L='cloth', k=.02); m.cap((-.13, .74, .03), (.13, .74, .03), .05, .05, '#ffb52e', 'body', L='cloth', k=.02); m.box((-.17, .46, .1), (.05, .07, .05), .02, '#b8703a', 'body', L='leather', k=.01)
        for i in range(5): a = (i - 2) * .32; m.ball((S(a) * .165, .7 - abs(i - 2) * -.012, Co(a) * .15 + .01), .018, ['#ff5a6a', '#ffd23a', '#4af0a0', '#4ab0ff', '#d06aff'][i], 'body', m=.2, ro=.15, n=8)
    tier('safra', '#f2b866', '#fff3dc', '#2a9aa8', '#ffc23a', 'riesig', .1, (.095, '#f2b866', '#f2b866', 6), ey='#3a8a4a', size=1.1, extra=ex)
@mon
def ulara():
    """Ulara: Schneeeule und Sternenlehrerin mit Brille, Sternenumhang und Federohren."""
    def ex(m, H):
        m.horn([(0, H + .03, .24), (0, H - .01, .3), (0, H - .06, .29)], .038, '#ffb52e', 'head', .006, 8)
        for g in (1, -1):
            m.ell((g * .085, H + .03, .15), (.1, .1, .055), '#fffdf6', 'head', L='hair', k=.01); m.cap((g * .085 - .07, H + .035, .235), (g * .085 - .05, H + .09, .23), .008, .008, '#ffc83a', 'head', L='plain', m=.9, ro=.2, k=0)
            n = 14
            for i in range(n): a, b = i / n * 2 * PI, (i + 1) / n * 2 * PI; m.cap((g * .083 + S(a) * .068, H + .035 + Co(a) * .068, .238), (g * .083 + S(b) * .068, H + .035 + Co(b) * .068, .238), .008, .008, '#ffc83a', 'head', L='plain', m=.9, ro=.2, k=0)
            for i in range(5): m.horn([(g * (.17 + .012 * i), .68 - i * .05, .0), (g * (.27 + .01 * i), .55 - i * .06, -.02), (g * .29, .44 - i * .05, -.04)], .04, '#e8e4f4' if i % 2 else '#c8c0e8', 'a' + ('l' if g > 0 else 'r') + '1', .008, 7, 'hair', flat=.35)
        m.cap((-.02, H + .035, .24), (.02, H + .035, .24), .008, .008, '#ffc83a', 'head', L='plain', m=.9, ro=.2, k=0)
        for i in range(11): a = PI * .5 + (i / 10) * PI; m.cap((S(a) * .13, .76, Co(a) * .12), (S(a) * .25, .3, Co(a) * .24), .055, .07, '#4a3ab0' if i % 2 else '#3a2c96', 'body', L='cloth', k=.03)
        for i in range(8): a = PI * .62 + (i / 7) * PI * .76; m.ball((S(a) * .295, .38 + .1 * (i % 3), Co(a) * .285), .016, '#ffe88a', 'body', m=-.8, n=6)
        m.ball((0, .76, .15), .035, '#ffe27a', 'body', m=-.6, n=8)
    tier('ulara', '#f2f0fa', '#ffffff', '#5a4ac0', '#3a2c96', 'feder', 0, None, kopf='#b8b0dc', ey='#ffb020', dick=1.12, nase=None, size=1.1, extra=ex)
@mon
def plitsch():
    """Plitsch: Otter mit Taucherbrille, Ringelhemd und Muschelkette."""
    def ex(m, H):
        m.cap((-.19, H + .14, .05), (.19, H + .14, .05), .028, .028, '#3a3a44', 'head', L='leather', k=.008)
        for g in (1, -1): m.ell((g * .075, H + .16, .15), (.068, .05, .03), '#ffb52e', 'head', L='plain', ro=.3, k=.006); m.ell((g * .075, H + .162, .172), (.05, .036, .02), '#7ae0ff', 'head', L='plain', m=-.25, ro=.05, k=.003)
        for g in (1, -1):
            for k in (-1, 0, 1): m.horn([(g * .06, H - .05, .24), (g * .15, H - .045 + k * .02, .24), (g * .22, H - .04 + k * .035, .2)], .004, '#fff8e8', 'head', .001, 4)
        for i in range(3): m.ell((0, .66 - i * .08, .0), (.166 + .008 * i, .016, .146 + .008 * i), '#ffffff', 'body', L='cloth', k=.004)
        for i in range(5): a = (i - 2) * .34; m.ell((S(a) * .17, .735 - .012 * (2 - abs(i - 2)), Co(a) * .15 + .01), (.024, .022, .012), '#fff0d8' if i % 2 else '#ff9ab0', 'body', L='plain', ro=.25, k=.003)
    tier('plitsch', '#8a5a3a', '#f0dcb8', '#2a8ad0', '#1a5a98', 'klein', .06, (.085, '#8a5a3a', '#7a4c30', 7), ey='#3a2418', size=1.0, extra=ex)
@mon
def gero():
    """Gero: stämmiger Dachs, Schmied mit Lederschürze, Schweißerbrille und Hammer am Gürtel."""
    def ex(m, H):
        m.ell((0, H + .09, .07), (.045, .1, .15), '#fffaf0', 'head', L='hair', k=.015); m.box((0, .5, .17), (.13, .19, .016), .02, '#a8683a', 'body', L='leather', k=.01); m.box((0, .5, .188), (.06, .05, .008), .01, '#7a4626', 'body', L='leather', k=.004)
        m.cap((.24, .5, .05), (.26, .3, .08), .016, .016, '#8a5a34', 'body', L='leather', k=0); m.box((.24, .52, .05), (.05, .034, .09), .01, '#a8b0bc', 'body', L='plain', m=.85, ro=.3, k=0)
        for g in (1, -1): m.ell((g * .07, H + .18, .11), (.052, .05, .03), '#c8a050', 'head', L='plain', m=.8, ro=.25, k=.006); m.ell((g * .07, H + .185, .132), (.036, .034, .018), '#ff9a3a', 'head', L='plain', m=-.3, ro=.1, k=.002)
        m.cap((-.19, H + .15, .02), (.19, H + .15, .02), .022, .022, '#4a3020', 'head', L='leather', k=.006); m.ell((0, H - .13, .13), (.1, .05, .06), '#fffaf0', 'jaw', L='hair', k=.02)
    tier('gero', '#5a5e6a', '#fffaf0', '#c8502a', '#4a4a58', 'klein', .1, (.075, '#5a5e6a', '#fffaf0', 4), ey='#4a7ac0', dick=1.25, maske='#2a2c36', size=1.1, extra=ex)
@mon
def wimbel():
    """Kapitänin Wimbel: Roter Panda mit Kapitänsmütze, Uniformjacke und geringeltem Schweif."""
    def ex(m, H):
        m.ell((0, H + .17, .02), (.19, .05, .17), '#fff8ee', 'head', L='cloth', k=.02); m.ell((0, H + .2, .0), (.2, .045, .18), '#fff8ee', 'head', L='cloth', k=.03); m.cap((-.16, H + .145, .07), (.16, H + .145, .07), .03, .03, '#1e3a78', 'head', L='cloth', k=.015); m.ell((0, H + .13, .19), (.13, .015, .07), '#16223e', 'head', L='leather', ro=.25, k=.01); m.ball((0, H + .165, .185), .026, '#ffcf3a', 'head', m=.9, ro=.2, n=8)
        for g in (1, -1):
            m.ell((g * .13, H - .03, .14), (.055, .05, .045), '#fff8ee', 'head', L='hair', k=.015); m.ell((g * .17, .72, .0), (.06, .025, .06), '#ffcf3a', 'body', L='cloth', k=.01)
            for i in range(3): m.ball((g * .06, .66 - i * .075, .145 + .006 * i), .014, '#ffcf3a', 'body', m=.9, ro=.2, n=8)
        m.cap((-.1, .76, .06), (.1, .76, .06), .045, .045, '#ff5a4a', 'body', L='cloth', k=.02)
    tier('wimbel', '#d8602a', '#fff0dc', '#2a4a9a', '#1e3470', 'rund', .07, (.1, '#d8602a', '#f8c890', 8), ey='#4a2a18', size=1.1, extra=ex)

# ---------- Menschen (Reich 4): dieselben Proportionen wie Nadim, Kleidung und Haare je Figur
TAU = 2 * math.pi
def mensch(id, sk='#d89a6c', hr='#2a1a14', kleid='#3a8ab8', kleid2='#f0c860', hose='#5a4a6a', schuh='#7a4a2a', art='hemd', haar='kurz', kopf=None, bart=None, ey='#5a3416', dick=1.0, size=1.5, gross=1.28, schmuck='#ffc83a', extra=None, hemd=None, frau=False):
    m = Mon(id, 'biped', .0145, .045, rough=.0018); m.meta['size'] = size; m.meta['uv'] = 2.4; D = dick; hemd = hemd or kleid
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .68, 0)); m.bone('head', 'body', (0, 1.2, .01)); m.bone('jaw', 'head', (0, 1.27, .1))
    br = .2 * D; m.ell((0, .84, 0), (br, .28, .15 * D), hemd, 'body', L='cloth', ro=.8, k=.03); m.ell((0, 1.05, -.005), (br * (.98 if not frau else .88), .12, .135 * D), hemd, 'body', L='cloth', ro=.8, k=.04); m.cap((-.13, 1.13, -.01), (.13, 1.13, -.01), .065, .065, hemd, 'body', L='cloth', k=.03)
    if art in ('robe', 'kleid'):
        # langes Gewand mit Falten und Saum
        for i in range(12): a = i / 12 * TAU; x, z = S(a), Co(a); m.cap((x * .15 * D, .8, z * .11 * D), (x * .235 * D, .14, z * .2 * D), .05, .062, kleid if i % 2 else hemd, 'body', L='cloth', ro=.85, k=.025)
        for i in range(18): a = i / 18 * TAU; m.ell((S(a) * .26 * D, .11, Co(a) * .225 * D), (.052, .028, .045), kleid2, 'body', L='cloth', ro=.6, k=.012)
    if art in ('robe', 'mantel'):
        # offener Mantel mit Borte vorn
        for g in (1, -1):
            m.cap((g * .1, 1.13, .1), (g * .13 * D, .62, .15 * D), .03, .034, kleid2, 'body', L='cloth', ro=.55, k=.008)
            if art == 'mantel': m.cap((g * .17 * D, 1.05, 0), (g * .23 * D, .42, -.02), .07, .085, kleid, 'body', L='cloth', k=.03)
        if art == 'mantel': m.cap((0, 1.05, -.1 * D), (0, .42, -.15 * D), .12, .17, kleid, 'body', L='cloth', k=.04)
    if art == 'weste':
        for g in (1, -1): m.ell((g * .12 * D, .9, .045), (.1 * D, .24, .125 * D), kleid, 'body', L='cloth', ro=.7, k=.01); m.cap((g * .045, 1.1, .135 * D), (g * .06, .7, .165 * D), .012, .012, kleid2, 'body', L='plain', m=.3, ro=.4, k=.004)
    if art == 'schuerze': m.box((0, .74, .165 * D), (.14 * D, .27, .012), .03, kleid2, 'body', L='leather', ro=.8, k=.012); m.cap((-.11, 1.0, .14), (-.05, 1.15, .07), .012, .012, kleid2, 'body', L='leather', k=0); m.cap((.11, 1.0, .14), (.05, 1.15, .07), .012, .012, kleid2, 'body', L='leather', k=0)
    # breite Schärpe mit Knoten und Schließe
    for i in range(3): m.ell((0, .66 + i * .034, 0), (.195 * D, .026, .15 * D), kleid2 if art != 'schuerze' else kleid, 'body', L='cloth', ro=.65, k=.008)
    m.ell((0, .695, .155 * D), (.034, .034, .016), schmuck, 'body', L='plain', m=.85, ro=.25, k=.004)
    H = 1.4; m.cap((0, 1.14, 0), (0, 1.24, .01), .055, .055, sk, 'body', L='plain', k=.02)
    m.ell((0, H, .02), (.165, .175, .16), sk, 'head', L='plain', ro=.55); m.ell((0, H - .09, .05), (.118 if not frau else .108, .09, .11), sk, 'head', L='plain', ro=.55, k=.04)
    nl = .2 if not frau else .192; m.cap((0, H + .015, .17), (0, H - .03, nl), .015, .026 if not frau else .021, sk, 'head', L='plain', ro=.5, k=.025)
    for g in (1, -1): m.ell((g * .09, H - .055, .135), (.036, .026, .02), lerpc(sk, '#ff7a6a', .16), 'head', L='plain', k=.02)
    if bart:
        bc = bart if isinstance(bart, str) else hr; m.ell((0, H - .135, .065), (.13, .095, .11), bc, 'jaw', L='hair', ro=.8, k=.012)
        for g in (1, -1): m.cap((0, H - .072, .187), (g * .075, H - .1, .158), .017, .01, bc, 'head', L='hair', k=.01); m.cap((g * .135, H - .1, .04), (g * .152, H + .02, 0), .028, .016, bc, 'head', L='hair', k=.012)
    else: m.ell((0, H - .1, .12), (.08, .05, .05), sk, 'jaw', L='plain', k=.03)
    m.horn([(-.05, H - .092, .172), (-.026, H - .112, .184), (.026, H - .112, .184), (.05, H - .092, .172)], .012, '#c8584e' if frau else '#c86a5a', 'head', .012, 7)
    for g, sd in ((1, 'l'), (-1, 'r')):
        m.eye((g * .07, H + .028, .142), .049 if not frau else .053, ey, 'head', (g * .25, .02, 1)); m.horn([(g * .028, H + .097, .172), (g * .07, H + .108, .163), (g * .12, H + .078, .134)], .013 if not frau else .01, bart if isinstance(bart, str) else hr, 'head', .005, 7, 'hair', flat=.6)
        m.ell((g * .165, H, 0), (.025, .045, .03), sk, 'head', L='plain', k=.015)
        if frau: m.ball((g * .178, H - .065, .01), .019, schmuck, 'head', m=.85, ro=.2); m.cap((g * .118, H + .05, .15), (g * .142, H + .068, .132), .008, .004, '#1a1012', 'head', L='hair', k=0)
        m.bone('a' + sd + '1', 'body', (g * br, 1.06, 0)); m.bone('a' + sd + '2', 'a' + sd + '1', (g * (br + .1), .84, .04)); A, B, C = V((g * br, 1.06, 0)), V((g * (br + .1), .84, .04)), V((g * (br + .04), .7, .2)); ae = kleid if art in ('robe', 'mantel') else hemd
        m.cap(A, B, .07, .066, ae, 'a' + sd + '1', L='cloth', k=.02); m.cap(B, C, .06, .08 if art in ('robe', 'mantel', 'kleid') else .05, ae, 'a' + sd + '2', L='cloth', k=.02); ringe(m, C, (g * -.1, -.55, .8), .066 if art in ('robe', 'mantel', 'kleid') else .046, .012, kleid2, 'a' + sd + '2', ro=.5)
        hand(m, (g * (br + .03), .68, .262), g, 'a' + sd + '2', sk, 1.1)
        m.bone('l' + sd + '1', 'body', (g * .09 * D, .58, 0)); m.bone('l' + sd + '2', 'l' + sd + '1', (g * .1 * D, .32, .02))
        if art not in ('robe', 'kleid'): m.cap((g * .09 * D, .6, 0), (g * .11 * D, .3, .02), .1 * D, .1 * D, hose, 'l' + sd + '1', L='cloth', ro=.85, k=.025)
        m.cap((g * .11 * D, .3, .02), (g * .1 * D, .13, 0), .095 * D, .052, hose, 'l' + sd + '2', L='cloth', ro=.85, k=.02)
        m.ell((g * .1 * D, .05, .05), (.064, .048, .115), schuh, 'l' + sd + '2', L='leather', ro=.5, k=.015); m.cap((g * .1 * D, .05, .15), (g * .1 * D, .1, .19), .026, .012, schuh, 'l' + sd + '2', L='leather', ro=.5, k=.012)
    # Haare
    dunkel, hell = hr, lerpc(hr, '#a8704a', .22)
    if haar == 'kurz' and kopf not in ('turban', 'kapuze', 'tuch'):
        for i in range(70):
            u = (i + .5) / 70; fy = 1 - u * 1.35; a = i * 2.39996; q = math.sqrt(max(0, 1 - fy * fy)); x, z = S(a) * q, Co(a) * q
            if z > .4 and fy < .5 or z > -.2 and fy < -.1 or kopf == 'kappe' and fy > .35: continue
            m.ball((x * .18, H + .05 + fy * .15, z * .175 - .005), .046 if fy > .2 else .036, hell if i % 3 == 0 else dunkel, 'head', ro=.6, L='hair', n=8)
    if haar in ('lang', 'zopf', 'zoepfe'):
        m.ell((0, H + .05, -.02), (.19, .17, .18), dunkel, 'head', L='hair', ro=.6, k=.01) if kopf != 'tuch' else None
        for g in (1, -1): m.horn([(0, H + .2, .1), (g * .1, H + .185, .13), (g * .165, H + .1, .1), (g * .18, H - .02, .04)], .046, hell if g > 0 else dunkel, 'head', .03, 10, 'hair')
        if haar == 'lang':
            for i in range(7): a = (i / 6 - .5) * 2.5; x, z = S(a) * .15, -Co(a) * .13; m.horn([(x, H + .06, z), (x * 1.2, H - .12, z * 1.2), (x * 1.15, H - .3, z * 1.15), (x * 1.3, H - .42 - .04 * (i % 2), z * 1.05)], .062, hell if i % 2 else dunkel, 'head', .016, 10, 'hair')
        if haar == 'zopf':
            for i in range(7): m.ball((.06 * S(i * .5), H - .02 - i * .062, -.19 - .02 * S(i)), .052 - i * .004, hell if i % 2 else dunkel, 'head', ro=.6, L='hair', n=9)
            m.ball((.0, H - .46, -.19), .03, schmuck, 'head', m=.8, ro=.3)
        if haar == 'zoepfe':
            for g in (1, -1):
                for i in range(5): m.ball((g * (.2 + .012 * i), H - .01 - i * .055, -.03), .046 - i * .004, hell if i % 2 else dunkel, 'head', ro=.6, L='hair', n=9)
                m.ball((g * .2, H + .03, -.03), .03, kleid2, 'head', ro=.5)
    if kopf == 'turban':
        for i in range(9): a = i * .7; m.ell((.02 * S(a), H + .12 + i * .012, -.01), (.2 - abs(i - 3) * .014, .034, .195 - abs(i - 3) * .014), kleid2 if i % 2 else lerpc(kleid2, '#ffffff', .25), 'head', L='cloth', ro=.8, k=.008)
        m.ell((0, H + .235, -.01), (.1, .05, .1), kleid, 'head', L='cloth', k=.02); m.ell((0, H + .15, .19), (.03, .036, .014), schmuck, 'head', L='plain', m=.85, ro=.2, k=.004); m.horn([(0, H + .17, .19), (.01, H + .28, .2), (.05, H + .37, .16)], .03, '#ffffff', 'head', .006, 8, 'hair', flat=.4)
    if kopf == 'fes': m.cap((0, H + .15, -.01), (0, H + .29, -.02), .135, .105, kleid2, 'head', L='cloth', ro=.8, k=.01); m.cap((0, H + .3, -.02), (-.13, H + .2, .02), .008, .008, schmuck, 'head', k=0); m.ell((-.135, H + .15, .02), (.018, .05, .018), schmuck, 'head', k=.004)
    if kopf == 'tuch':
        m.ell((0, H + .045, -.03), (.195, .19, .185), kleid2, 'head', L='cloth', ro=.85, k=.01); m.horn([(.17, H - .02, .06), (.13, H - .16, .09), (-.02, H - .2, .11), (-.15, H - .17, .05)], .05, kleid2, 'head', .03, 9, 'cloth')
        for i in range(9): a = (i / 8 - .5) * 1.9; m.ball((S(a) * .186, H + .125, Co(a) * .165 - .005), .012, schmuck, 'head', m=.85, ro=.25)
        m.horn([(0, H, -.19), (.03, H - .18, -.22), (.0, H - .4, -.19)], .09, kleid2, 'head', .05, 10, 'cloth')
    if kopf == 'kapuze': m.ell((0, H + .045, -.045), (.215, .225, .2), kleid, 'head', L='cloth', ro=.9, k=.01); m.horn([(0, H + .22, -.06), (0, H + .28, -.18), (0, H + .2, -.3)], .09, kleid, 'head', .012, 9, 'cloth'); m.horn([(-.17, H - .1, .08), (-.19, H + .08, .11), (-.1, H + .225, .12), (.1, H + .225, .12), (.19, H + .08, .11), (.17, H - .1, .08)], .026, kleid2, 'head', .026, 16, 'cloth')
    if kopf == 'kappe': m.ell((0, H + .12, -.01), (.185, .11, .18), kleid2, 'head', L='cloth', ro=.8, k=.01); [m.ball((S(i / 10 * TAU) * .183, H + .11, Co(i / 10 * TAU) * .178 - .01), .014, schmuck, 'head', m=.8, ro=.3) for i in range(10)]
    if extra: extra(m, H)
    hz = V((0, 1.2, .01)); K = gross; hb = {m.bi['head'], m.bi['jaw']}; up = lambda p: np.array(hz) + (np.array(p) - np.array(hz)) * K
    for i, q in enumerate(m.pr):
        if q[5] in hb: q = list(q); q[1] = up(q[1]); q[2] = up(q[2]) if q[0] == 'c' else q[2] * K; q[3] = tuple(x * K for x in q[3]) if q[0] == 'c' else q[3]; m.pr[i] = tuple(q)
    for i, q in enumerate(m.ex):
        if q[3] in ('head', 'jaw'): q = list(q); q[0] = up(q[0]); m.ex[i] = tuple(q)
    m.build()
def lerpc(a, b, t): h = lambda c: [int(c[i:i + 2], 16) for i in (1, 3, 5)]; return '#%02x%02x%02x' % tuple(round(x + (y - x) * t) for x, y in zip(h(a), h(b)))
def ringe(mm, c, ax, r, t, col, b, m=0, ro=.4):
    a = np.array(ax, float); a /= np.linalg.norm(a); u = np.cross(a, (0, 1, 0) if abs(a[1]) < .9 else (1, 0, 0)); u /= np.linalg.norm(u); v = np.cross(a, u); c = np.array(c, float)
    mm.horn([tuple(c + u * S(i / 12 * TAU) * r + v * Co(i / 12 * TAU) * r) for i in range(13)], t, col, b, t, 24, 'cloth', m=m, ro=ro)
def laterne(m, x, y, z, b, c='#ffd070'): m.cap((x, y + .16, z), (x, y + .07, z), .006, .006, '#c8a050', b, m=.8, ro=.3, k=0); m.crystal((x, y, z), (0, 1, 0), .07, .05, c, b, m=-.9, n=6); m.ell((x, y + .075, z), (.045, .016, .045), '#c8a050', b, L='plain', m=.8, ro=.3, k=0); m.ell((x, y - .07, z), (.045, .016, .045), '#c8a050', b, L='plain', m=.8, ro=.3, k=0)
@mon
def layla(): """Layla, Nadims Schwester: Seglerin und Kartenzeichnerin."""; mensch('layla', '#e0a478', '#2e1c16', '#1f9aa8', '#ffb84a', '#f4e6cc', '#8a4a2a', 'mantel', 'lang', None, None, '#6a4a1e', frau=True, hemd='#fff2dc', size=1.45, extra=lambda m, H: (ringe(m, (0, H + .11, -.02), (0, 1, .12), .182, .022, '#ffb84a', 'head', ro=.6), m.crystal((0, H + .135, .172), (0, .2, 1), .03, .03, '#4af0e0', 'head', m=-.7, n=5), m.cap((-.16, .5, -.2), (.2, 1.15, -.2), .035, .035, '#b8804a', 'body', L='leather', k=0)))
@mon
def farid(): """Farid, der Lampenmacher: rund, herzlich, mit Fes und Laterne."""; mensch('farid', '#c88a5c', '#3a2a24', '#a8402e', '#d8963a', '#4a3a5a', '#5a3420', 'schuerze', 'kurz', 'fes', '#8a7a72', '#4a2e18', dick=1.3, size=1.5, hemd='#f0dcb8', extra=lambda m, H: laterne(m, -.29, .54, .28, 'ar2'))
@mon
def jamila(): """Jamila, die Geschichtenerzählerin: alt, klein, mit besticktem Tuch."""; mensch('jamila', '#b87a52', '#d8d4d8', '#7a3a98', '#e85a7a', '#5a3a6a', '#8a5a34', 'kleid', 'kurz', 'tuch', None, '#3a2414', dick=1.12, size=1.25, frau=True, extra=lambda m, H: (m.box((-.23, .74, .33), (.11, .016, .085), .006, '#3a6ab8', 'ar2', rot=(-.5, 0, 0), L='leather', k=0), m.box((-.23, .754, .336), (.1, .01, .075), .004, '#fff6e0', 'ar2', rot=(-.5, 0, 0), L='plain', k=0)))
@mon
def samir(): """Samir, Anführer der Kinderbande."""; mensch('samir', '#d09468', '#1e1412', '#e8603a', '#ffd23a', '#3a6a9a', '#b87a4a', 'weste', 'kurz', 'kappe', None, '#4a2e18', size=1.02, gross=1.52, hemd='#fff4e0', dick=.95)
@mon
def noor(): """Noor, klügstes Kind der Bande."""; mensch('noor', '#b87c54', '#241614', '#ff8ab0', '#8a5ae0', '#8a5ae0', '#d8a05a', 'kleid', 'zoepfe', None, None, '#5a3a1a', size=.98, gross=1.54, frau=True, dick=.95, hemd='#ff9ac0')
@mon
def karim(): """Karim, Torwache ohne Auftrag."""; mensch('karim', '#a86a44', '#1e1412', '#2a4a8a', '#e8e2f0', '#3a3a5a', '#4a3020', 'weste', 'kurz', 'turban', True, '#3a2414', dick=1.15, size=1.65, hemd='#c8d0e0', extra=lambda m, H: (m.cap((-.26, .05, .3), (-.24, 1.75, .28), .017, .017, '#8a5a34', 'ar2', L='plain', k=0), m.crystal((-.24, 1.77, .28), (0, 1, 0), .16, .045, '#ffd870', 'ar2', m=.7, n=4)))
@mon
def zahra(): """Zahra, Bäckerin und Mutter der halben Gasse."""; mensch('zahra', '#d89c70', '#3a2018', '#d8485a', '#fff0d8', '#8a3a4a', '#8a5a34', 'schuerze', 'zopf', None, None, '#4a6a2e', dick=1.2, size=1.42, frau=True, hemd='#3aa890')
@mon
def namenhaendler():
    """Der Namenhändler: hager, freundlich lächelnd, Mantel voller kleiner Namensschilder."""
    def ex(m, H):
        for i in range(26): a = i * 2.39996; y = .25 + (i / 26) * .8; r = .25 - .08 * (y - .25); m.box((S(a) * r, y, Co(a) * r * .88), (.034, .022, .01), .004, ('#ffe8b0', '#c8f0ff', '#ffd0e0')[i % 3], 'body', rot=(0, a, .2 * S(i)), L='plain', ro=.5, k=0)
        m.cap((.24, .05, .3), (.235, 1.5, .27), .02, .016, '#3a2a4a', 'al2', L='plain', k=0); ringe(m, (.235, 1.6, .27), (0, 0, 1), .1, .016, '#e8c860', 'al2', m=.85, ro=.25); m.crystal((.235, 1.6, .27), (0, 1, 0), .07, .04, '#b88aff', 'al2', m=-.9, n=6)
        for g in (1, -1): m.horn([(0, H - .07, .19), (g * .07, H - .07, .19), (g * .13, H - .02, .17), (g * .15, H + .03, .16)], .014, '#1a1420', 'head', .004, 10, 'hair')
    mensch('namenhaendler', '#c8b0a8', '#1a1420', '#3a2a5e', '#c8a0ff', '#2a2040', '#1a1428', 'robe', 'kurz', 'kapuze', None, '#b88aff', dick=.96, size=1.9, gross=1.2, schmuck='#e8c860', extra=ex)

if __name__ == '__main__':
    for n in (sys.argv[1:] or list(REG)): REG[n]()
