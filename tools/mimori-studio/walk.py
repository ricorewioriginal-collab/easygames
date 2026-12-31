#!/usr/bin/env python3
"""Spaziergang: Landschaft, Tiere und Fundstücke. Aufruf: python walk.py <Ausgabe walk.bin>. Figur ist rund 2,7 Einheiten groß."""
import sys, numpy as np
from kit import Kit, write
import rooms as Z
pi = np.pi; cos, sin = np.cos, np.sin; P = {}; R = np.random.default_rng(5)
def prop(f): P[f.__name__.rstrip('_')] = f; return f
def ring(n, r, y=0, o=0): return [(cos(o + i * 2 * pi / n) * r, y, sin(o + i * 2 * pi / n) * r) for i in range(n)]
def eyes(k, x, y, z, s=.03, g=.06): [(k.ball(s, '#fff', x, y, z + q * g, seg=9, rough=.2), k.ball(s * .62, '#15111c', x + s * .55, y, z + q * g * 1.05, seg=8, rough=.1)) for q in (-1, 1)]
# ---------------- Bäume und Pflanzen ----------------
@prop
def baum(k): Z.tree(k, 0, 0, 1.75)
@prop
def herbst(k): Z.tree(k, 0, 0, 1.6, ('#ff9a3c', '#ffc04a', '#e8663a'))
@prop
def kirsche(k): Z.tree(k, 0, 0, 1.45, ('#ffa9cb', '#ffc6dd', '#f58bb6'))
@prop
def birke(k):
    k.tube([(0, -.1, 0), (.12, 2.2, 0), (0, 5.2, .05)], [.2, .15, .06], '#f4f1ea', rough=.8); [k.box(.2, .06, .3, '#4a4450', .02, .08 * (-1) ** i, .6 + i * .62, .05) for i in range(6)]
    for x, y, z, r in ((0, 5.3, 0, .95), (.7, 4.5, .1, .7), (-.65, 4.3, 0, .72), (.1, 3.9, .5, .6), (-.2, 6.1, -.1, .62)): k.ball((r * .85, r, r * .85), ('#a5d65a', '#8cc64a', '#bfe573')[int(r * 10) % 3], x, y, z, mat='leaf', rough=.9, seg=18)
@prop
def tanne(k):
    k.cyl(.24, 1.1, '#7a5238', y=-.1, mat='wood', seg=12)
    for i in range(5): r = 1.65 - i * .3; y = .75 + i * .98; k.lathe([(.01, 1.5), (r * .42, .75), (r, .02), (r * .8, -.06), (.01, .12)], ('#2f7d55', '#37905f')[i % 2], y=y, mat='leaf', rough=.95, seg=20)
@prop
def palme(k):
    k.tube([(0, -.1, 0), (.25, 1.6, 0), (.75, 3.4, 0), (1.3, 4.9, 0)], [.26, .2, .17, .15], '#b98a5a', rough=.9, mat='wood'); [k.torus(.23 - i * .008, .035, '#96683f', x=.02 + .03 * i ** 1.45, y=.4 + i * .48) for i in range(9)]
    for i in range(8): a = i * pi / 4 + .2; k.tube([(1.3, 4.9, 0), (1.3 + cos(a) * .9, 5.45, sin(a) * .9), (1.3 + cos(a) * 1.9, 4.95, sin(a) * 1.9), (1.3 + cos(a) * 2.35, 4.1, sin(a) * 2.35)], [.09, .24, .2, .02], ('#3fae5a', '#56c268')[i % 2], seg=6, mat='leaf')
    [k.ball(.2, '#6b4326', 1.3 + x, 4.72, z, seg=12, rough=.6) for x, z in ((.2, .15), (-.18, .16), (0, -.2))]
@prop
def gras(k):
    for i in range(9): a = i * 2.4; r = .03 * i; h = .34 + .16 * ((i * 7) % 5) / 5; k.tube([(cos(a) * r, 0, sin(a) * r), (cos(a) * (r + .05), h * .6, sin(a) * (r + .05)), (cos(a) * (r + .17), h, sin(a) * (r + .17))], [.034, .026, .004], ('#5fbf4a', '#78d05a', '#4ca843')[i % 3], seg=4, sub=2, mat='leaf')
def blumen(k, cs): [Z.flower(k, x, z, c, s) for (x, z, s), c in zip(((0, 0, 1.1), (.3, .12, .85), (-.26, .1, .95), (.1, -.24, .8)), cs * 2)]
@prop
def blume1(k): blumen(k, ['#ff7fa5', '#ffffff'])
@prop
def blume2(k): blumen(k, ['#8f7bff', '#ffd24a'])
@prop
def strauch(k): [k.ball((r, r * .85, r), c, x, y, z, mat='leaf', rough=.9) for x, y, z, r, c in ((0, .5, 0, .62, '#4fae55'), (.55, .36, .1, .45, '#5dbd5f'), (-.55, .38, 0, .47, '#43a04e'), (.1, .4, .4, .4, '#67c25f'))]; [k.ball(.07, '#ff4f6d', cos(a) * .52, .45 + .3 * sin(a * 3), .3 + .28 * sin(a), seg=8, rough=.2) for a in np.arange(0, 3.3, .42)]
@prop
def farn(k):
    for i in range(7): a = i * .9; k.tube([(0, 0, 0), (cos(a) * .3, .5, sin(a) * .3), (cos(a) * .75, .42, sin(a) * .75)], [.05, .13, .01], ('#3f9d55', '#58b565')[i % 2], seg=5, sub=4, mat='leaf')
@prop
def pilz(k): k.lathe([(.14, 0), (.11, .25), (.12, .46)], '#fff3df', rough=.7); k.lathe([(.12, .40), (.40, .38), (.40, .46), (.27, .66), (.001, .74)], '#e8323c', rough=.2); [k.ball((.055, .025, .055), '#fff', cos(a) * r, y, sin(a) * r, seg=8) for a, r, y in ((0, .0, .74), (.6, .24, .67), (2.1, .25, .665), (3.7, .24, .67), (5, .25, .665), (1.4, .36, .55), (4.3, .36, .55), (2.9, .36, .55))]
@prop
def stein(k): k.ball((.55, .36, .42), '#a9a3b5', 0, .18, 0, mat='stone', seg=14); k.ball((.3, .22, .28), '#bdb7c8', .45, .1, .15, mat='stone', seg=12); k.ball((.3, .05, .24), '#7fc25f', -.05, .5, .03, mat='leaf', seg=12)
# ---------------- Wege, Häuser, Strand ----------------
@prop
def bank(k):
    [k.box(2.3, .09, .2, '#c98a4f', .03, 0, .72, z, mat='wood') for z in (-.2, .03, .26)]; [k.box(2.3, .2, .08, '#c98a4f', .03, 0, y, -.36 - (y - .9) * .16, mat='wood') for y in (.98, 1.28)]
    for s in (-1, 1): k.box(.12, .74, .12, '#3b3f58', .03, s * .9, 0, .22); k.box(.12, 1.5, .12, '#3b3f58', .03, s * .9, 0, -.4)
@prop
def laterne(k): k.lathe([(.22, 0), (.16, .16), (.07, .3), (.06, 3.6)], '#34384f', rough=.4, mat='metal'); k.lathe([(.08, 3.6), (.26, 3.75), (.32, 4.35)], '#ffe6a8', em=.25, emn=2.6, seg=8); k.lathe([(.42, 4.33), (.3, 4.5), (.06, 4.72), (.001, 4.86)], '#34384f', seg=12)
@prop
def wegweiser(k):
    k.box(.16, 2.3, .16, '#9a6a42', .03, mat='wood')
    for y, s, c in ((1.72, 1, '#ffcf5a'), (1.24, -1, '#7fd6f5')): k.box(1.1, .34, .09, c, .03, s * .42, y, .1, rough=.5); k.lathe([(.001, -.045), (.24, -.045), (.24, .045), (.001, .045)], c, x=s * .97, y=y + .17, z=.1, seg=4) if 0 else k.ball((.2, .17, .045), c, s * .97, y + .17, .1, seg=12)
@prop
def zaun(k): [k.box(.17, 1.0, .07, '#fffaf0', .03, x) or k.ball((.085, .08, .035), '#fffaf0', x, 1.0, 0, seg=8) for x in np.arange(-1.2, 1.3, .4)]; [k.box(2.8, .1, .05, '#fffaf0', .02, 0, y, -.05) for y in (.3, .68)]
def haus(k, w, dach, tuer, h=4.2, fach=False):
    k.box(4.2, h, 3, w, .08, mat='plaster'); k.box(4.35, .4, 3.15, '#b9a9a0', .05, mat='stone')
    a = .72; L = 2.75
    for s in (-1, 1):
        with k.at(s * 1.08, h + .95, 0, rz=-s * a): k.box(L + .25, .2, 3.7, dach, .05, 0, -.1, 0, mat='tiles', uv=1.6)
    for i in range(9): u = i / 9; k.box(4.0 * (1 - u) + .1, .24, 2.96, w, .01, 0, h + i * .2, 0, seg=1)
    k.box(.5, 1.5, .5, '#b5685a', .04, 1.15, h + .75, -.4, mat='brick')
    k.box(1.0, 2.05, .16, tuer, .06, -.95, .2, 1.5, mat='wood'); k.box(1.24, 2.25, .1, '#fff8ea', .04, -.95, .16, 1.48); k.ball(.07, '#ffd35a', -.6, 1.2, 1.62, seg=10, mat='metal')
    def fenster(x, y, q=1): k.box(1.1 * q, 1.1 * q, .12, '#fff8ea', .04, x, y, 1.5); [k.box(.42 * q, .42 * q, .06, '#ffe9a8', .02, x + i * .24 * q, y + .08 + j * .48 * q, 1.55, em=.08, emn=1.7, rough=.1) for i in (-1, 1) for j in (0, 1)]; k.box(1.2 * q, .14, .3, '#c98a4f', .03, x, y - .1, 1.62, mat='wood'); [k.ball(.11, c, x + d * q, y + .1, 1.68, seg=8, rough=.7) for d, c in ((-.4, '#ff6f91'), (-.14, '#ffd24a'), (.14, '#ff6f91'), (.4, '#ffffff'))]
    fenster(.95, 1.2); fenster(-.95, 2.9, .9); fenster(.95, 2.9, .9); fenster(0, h + .25, .7)
    if fach: [k.box(.14, h - .5, .08, '#7a4a30', .02, x, .4, 1.51, mat='wood') for x in (-2, 0, 2)]; k.box(4.2, .16, .1, '#7a4a30', .02, 0, 2.55, 1.52, mat='wood')
@prop
def haus1(k): haus(k, '#ffd9a8', '#d9584a', '#4a9a8a')
@prop
def haus2(k): haus(k, '#fff3e2', '#7a5a8f', '#c9503f', 4.4, True)
@prop
def haus3(k): haus(k, '#a8dcef', '#e88a4a', '#7a5ad0', 4.0)
@prop
def briefkasten(k): k.box(.14, .95, .14, '#5b5f78', .03); k.box(.62, .75, .42, '#ffcf2e', .08, 0, .85, 0, rough=.3); k.box(.42, .06, .02, '#3a2a20', .01, 0, 1.36, .215); k.ball((.12, .09, .01), '#3a2a20', 0, 1.1, .215, seg=12)
@prop
def brunnen(k): k.lathe([(1.35, 0), (1.4, .62), (1.2, .66), (1.14, .5)], '#c9c2cf', mat='stone'); k.cyl(1.15, .04, '#6fd0f2', y=.46, rough=.04, em=.08); k.lathe([(.22, .3), (.13, 1.3), (.6, 1.52), (.62, 1.62), (.12, 1.56), (.09, 2.1), (.16, 2.2), (.001, 2.3)], '#d5cfda', mat='stone'); k.cyl(.52, .02, '#8fe0fa', y=1.58, rough=.04, em=.1)
@prop
def schirm(k):
    k.tube([(0, 0, 0), (.15, 3.1, 0)], .045, '#fff', sub=1, seg=8); n = 10
    for i in range(n):
        a0, a1 = i * 2 * pi / n, (i + 1) * 2 * pi / n; t = np.linspace(0, 1, 7); v, nn = [], []
        for u in t:
            for a in np.linspace(a0, a1, 4): r = 1.75 * sin(u * 1.45) / sin(1.45); y = 3.2 - .85 * (1 - cos(u * 1.45)) / (1 - cos(1.45)); v.append((.15 + cos(a) * r, y, sin(a) * r)); nn.append((cos(a) * u, 1.1 - u * .5, sin(a) * u))
        f = [q for i2 in range(6) for j in range(3) for q in ((i2 * 4 + j, i2 * 4 + j + 1, i2 * 4 + 4 + j), (i2 * 4 + j + 1, i2 * 4 + 5 + j, i2 * 4 + 4 + j))]; k.add(v, nn, f, ('#ff5f7f', '#fff')[i % 2], mat='fabric', rough=.8); k.add([(x, y - .03, z) for x, y, z in v], [(-a, -b, -c) for a, b, c in nn], f, ('#d94a68', '#e6dede')[i % 2], mat='fabric')
    k.box(1.5, .05, 2.4, '#5ac8f0', .02, 1.4, .0, .3, mat='carpet'); [k.box(1.5, .055, .2, '#fff', .02, 1.4, 0, z, mat='carpet') for z in (-.6, .1, .8)]
@prop
def korb(k): k.box(1.9, .55, 1.0, '#e3b77a', .08, mat='fabric'); k.box(1.9, 1.9, .25, '#e3b77a', .1, 0, .4, -.42, mat='fabric'); [k.box(.2, 1.3, 1.0, '#d3a468', .08, s * .9, .45, -.02, mat='fabric') for s in (-1, 1)]; k.box(2.0, .2, 1.25, '#e3b77a', .09, 0, 2.18, .02, mat='fabric'); [k.pillow(.42, .3, .85, ('#4a8ae8', '#fff')[i % 2], -.62 + i * .41, .5, .05, mat='fabric') for i in range(4)]; [k.box(.4, 1.2, .1, ('#4a8ae8', '#fff')[i % 2], .04, -.62 + i * .41, .78, -.28, mat='fabric') for i in range(4)]
@prop
def burg(k):
    s = '#edcf92'; k.lathe([(1.0, 0), (.85, .12), (.8, .2)], s, mat='carpet'); k.box(.95, .5, .95, s, .04, 0, .15, mat='carpet')
    for x, z in ((-.5, .5), (.5, .5), (-.5, -.5), (.5, -.5)): k.cyl(.24, .85, s, x=x, y=.1, z=z, r2=.2, mat='carpet', seg=14); [k.box(.09, .1, .09, s, .01, x + a * .15, .93, z + b * .15, mat='carpet') for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
    k.cyl(.27, .7, s, y=.6, r2=.22, mat='carpet', seg=16); k.lathe([(.28, 0), (.001, .4)], s, y=1.28, mat='carpet'); k.tube([(0, 1.6, 0), (0, 2.1, 0)], .015, '#a67c52', sub=1, seg=5); k.box(.3, .2, .02, '#ff4f6d', .005, .16, 1.88); k.box(.26, .34, .03, '#a5814c', .02, 0, .15, .48)
@prop
def boot(k):
    k.lathe([(.001, 0), (.5, .08), (.75, .5), (.7, .55), (.001, .5)], '#e8503f', seg=24, rough=.3) ; k.parts[-1]['v'] = k.parts[-1]['v'] * [2.1, 1, 1]; k.tube([(0, .4, 0), (0, 3.9, 0)], .05, '#8a5f43', sub=1); 
    for x0, x1, c in ((.1, 1.45, '#ffffff'), (-.1, -1.0, '#ffd35a')): v = [(x0, .9, 0), (x1, .9, 0), (x0, 3.75, 0)]; [k.add([(x, y, z + d * .02) for x, y, z in v], [(0, 0, d)] * 3, [(0, 1, 2)], c, mat='fabric') for d in (-1, 1)]
@prop
def leuchtturm(k): [k.cyl(1.15 - i * .11, 1.35, ('#ffffff', '#e8433f')[i % 2], y=.5 + i * 1.33, r2=1.04 - i * .11, seg=26, rough=.5) for i in range(5)]; k.ball((2.3, .7, 1.9), '#a9a3b5', 0, .1, 0, mat='stone'); k.cyl(.95, .14, '#34384f', y=7.15); k.cyl(.48, .85, '#fff2b0', y=7.28, em=.4, emn=3); k.lathe([(.72, 8.1), (.4, 8.5), (.001, 8.75)], '#e8433f')
@prop
def eiswagen(k):
    k.box(2.3, 1.15, 1.15, '#ff9ec4', .12, 0, .45, 0, rough=.25); k.box(2.42, .13, 1.27, '#fff', .05, 0, 1.56, 0, rough=.3); [k.box(.24, 1.0, .03, '#fff', .01, x, .55, .575) for x in (-.8, -.32, .16, .64)]
    for x in (-.72, .72): k.torus(.36, .06, '#4a3a55', x=x, y=.38, z=.62, face='z'); k.cyl(.07, .1, '#ffd35a', x=x, y=.33, z=.6, seg=10); [k.tube([(x, .38, .62), (x + cos(a) * .34, .38 + sin(a) * .34, .62)], .018, '#ffd35a', sub=1, seg=5) for a in np.arange(0, 6.2, pi / 4)]
    [k.tube([(x, 1.6, -.4), (x, 3.0, -.4)], .04, '#fff', sub=1, seg=8) for x in (-1.05, 1.05)]
    for i in range(6):
        with k.at(-1.05 + i * .42, 3.0, 0, rx=.16): k.box(.42, .1, 1.7, ('#ff5f8f', '#fff')[i % 2], .03, 0, 0, .05, mat='fabric')
    [k.ball(.17, c, -.75 + i * .5, 1.75, .1, seg=16, rough=.5, mat='plaster') for i, c in enumerate(('#ff9ec4', '#8a5a3a', '#fff3d6', '#9fe0a0'))]
    k.lathe([(.001, 3.2), (.05, 3.24), (.22, 3.85)], '#e7a657', mat='tiles', uv=2); k.ball(.27, '#fff3d6', 0, 4.02, 0, rough=.5); k.ball(.08, '#e8223f', 0, 4.3, 0, rough=.1, seg=10)
@prop
def teich(k):
    k.cyl(2.1, .05, '#58b9e6', rough=.03, em=.05, seg=30); [k.ball((.32, .2, .28), ('#a9a3b5', '#bdb7c8')[i % 2], x, .05, z, mat='stone', seg=10) for i, (x, y, z) in enumerate(ring(16, 2.12))]; [k.cyl(.3, .025, '#4fae55', x=x, y=.05, z=z, seg=14, mat='leaf') for x, z in ((1, .5), (1.35, -.4), (-1.1, -.7))]; Z.flower(k, 1, .5, '#ffb3d6', .6, -.15)
    [k.tube([(-1.5 + i * .16, 0, -1.2), (-1.5 + i * .2, 1.3 + .2 * (i % 2), -1.25)], .025, '#4f9d4a', sub=1, seg=5) or k.tube([(-1.5 + i * .19, 1.05, -1.25), (-1.5 + i * .2, 1.35, -1.25)], .06, '#7a4a30', sub=1, seg=7) for i in range(4)]
@prop
def windrad(k): k.lathe([(1.1, 0), (.72, 4.3)], '#fff6e6', mat='plaster'); k.lathe([(.86, 4.25), (.55, 4.9), (.001, 5.3)], '#c9503f'); k.box(.7, 1.3, .12, '#7a4a30', .05, 0, 0, 1.0, mat='wood'); k.box(.5, .5, .1, '#ffe9a8', .03, 0, 2.6, .88, em=.05, emn=1.6)
@prop
def fluegel(k):
    k.ball(.17, '#7a4a30', 0, 0, .05, seg=12)
    for i in range(4):
        with k.at(rz=i * pi / 2 + .4): k.box(.1, 2.6, .07, '#8a5f43', .02, 0, 0, 0, mat='wood'); k.box(.55, 1.9, .03, '#fffaf0', .01, .3, .6, 0, mat='fabric')
@prop
def ballon(k): k.ball((.42, .5, .42), '#ff5f8f', 0, 2.3, 0, rough=.12); k.lathe([(.001, .08), (.07, 0)], '#ff5f8f', y=1.75, seg=10); k.tube([(0, 1.76, 0), (.08, 1.1, 0), (-.05, .5, 0), (.02, 0, 0)], .01, '#fff', seg=4)
# ---------------- Tiere: schauen nach +x ----------------
@prop
def ente(k): k.ball((.36, .23, .25), '#fff6d8', 0, .24, 0, rough=.6, mat='carpet'); k.ball((.17, .12, .1), '#ffe9a0', -.36, .36, 0, mat='carpet'); k.ball((.18, .19, .17), '#fff6d8', .28, .57, 0, mat='carpet'); k.ball((.13, .04, .09), '#ff9a2e', .48, .55, 0, seg=12, rough=.3); eyes(k, .38, .63, 0, .035, .1); [k.ball((.24, .12, .05), '#ffeab0', -.04, .28, s * .23, mat='carpet') for s in (-1, 1)]
@prop
def igel(k):
    k.ball((.4, .3, .3), '#7a5a44', -.05, .3, 0, mat='carpet'); k.ball((.26, .18, .19), '#f2d3ac', .28, .23, 0); k.ball(.055, '#2a1a1a', .54, .25, 0, seg=10, rough=.1); eyes(k, .42, .33, 0, .035, .1); [k.ball((.08, .05, .06), '#d9b48a', x, .03, z, seg=8) for x in (-.25, .2) for z in (-.15, .15)]
    for i in range(90):
        u = (i + .5) / 90; ph = np.arccos(1 - 1.05 * u); a = i * 2.4; d = np.array([-cos(ph) * .35 - .2 + sin(ph) * cos(a) * .55, sin(ph) * abs(sin(a)) * .9 + .25, sin(ph) * cos(a + 1.57)]); d /= np.linalg.norm(d); p = np.array([-.08, .3, 0]) + d * [.38, .29, .29]; q = p + d * .15
        if d[0] < .62: k.tube([tuple(p), tuple(q)], [.028, .003], ('#4a3428', '#8a6a50')[i % 2], sub=1, seg=4)
@prop
def eichhorn(k): k.ball((.24, .28, .2), '#d9703a', 0, .32, 0, mat='carpet'); k.ball((.12, .2, .13), '#fff0dc', .14, .3, 0, mat='carpet'); k.ball((.2, .18, .17), '#d9703a', .14, .7, 0, mat='carpet'); k.ball((.09, .07, .08), '#fff0dc', .3, .65, 0); k.ball(.03, '#2a1a1a', .39, .68, 0, seg=8); eyes(k, .27, .76, 0, .035, .09); [k.ball((.04, .1, .05), '#c25a2a', .1, .9, s * .1, seg=8) for s in (-1, 1)]; k.tube([(-.18, .12, 0), (-.5, .25, 0), (-.5, .75, 0), (-.28, 1.0, 0), (-.42, 1.12, 0)], [.07, .16, .2, .17, .05], '#c25a2a', mat='carpet'); k.ball((.09, .07, .07), '#8a5a34', .34, .42, 0, seg=10); [k.tube([(.12, .42, s * .14), (.32, .42, s * .05)], .04, '#d9703a', sub=1, seg=7) for s in (-1, 1)]
@prop
def krebs(k): k.ball((.24, .16, .34), '#f0503c', 0, .24, 0, rough=.3); [k.tube([(.05, .36, s * .1), (.08, .52, s * .1)], .02, '#f0503c', sub=1, seg=6) or k.ball(.055, '#fff', .09, .56, s * .1, seg=10) or k.ball(.03, '#111', .135, .56, s * .1, seg=8) for s in (-1, 1)]; [k.tube([(0, .2, s * .25), (.02, .26, s * .5), (.05, .02, s * .6)], .025, '#d9402e', seg=5, sub=3) or k.tube([(-.12, .2, s * .25), (-.16, .24, s * .48), (-.2, .02, s * .55)], .025, '#d9402e', seg=5, sub=3) for s in (-1, 1)]; [k.tube([(.12, .24, s * .25), (.3, .3, s * .4)], .04, '#f0503c', sub=1, seg=7) or k.ball((.12, .1, .09), '#ff6a50', .4, .36, s * .4, seg=12, rough=.25) for s in (-1, 1)]
@prop
def moewe(k): k.ball((.34, .16, .15), '#ffffff', 0, 0, 0); k.ball((.12, .12, .11), '#fff', .32, .1, 0); k.ball((.09, .03, .035), '#ffb02e', .47, .08, 0, seg=8); eyes(k, .38, .14, 0, .02, .08); [k.tube([(.02, .06, s * .1), (0, .2, s * .5), (-.12, .12, s * 1.0)], [.1, .09, .01], '#dfe6f2', seg=6) for s in (-1, 1)]
@prop
def falter(k): k.tube([(-.12, 0, 0), (.14, .02, 0)], [.02, .03], '#3a2a40', sub=1, seg=7); [k.ball((.13, .012, .13), '#ff9a3c', .06, .01, s * .15, seg=12, em=.15, emn=.8) or k.ball((.09, .012, .09), '#ffd35a', -.1, .01, s * .11, seg=10, em=.15, emn=.8) or k.tube([(.14, .02, 0), (.24, .1, s * .05)], .006, '#3a2a40', sub=1, seg=4) for s in (-1, 1)]
# ---------------- Fundstücke (rund 0,4 groß, Mitte bei 0) ----------------
@prop
def z0(k): k.ball((.2, .18, .2), '#7a3a1c', rough=.08); k.ball((.11, .05, .11), '#e8cfa0', 0, .15, 0, rough=.5)                       # Kastanie
@prop
def z1(k):                                                                                                                         # vierblättriges Kleeblatt
    with k.at(rx=1.2): [k.ball((.12, .02, .1), '#3fbf55', cos(a) * .13, 0, sin(a) * .13, seg=12, rough=.5) for a in np.arange(.78, 6.9, pi / 2)]; k.tube([(0, 0, 0), (.05, -.01, .18), (.02, -.02, .32)], .015, '#2f9d45', seg=5)
@prop
def z2(k): k.tube([(-.22, -.24, 0), (0, 0, .02), (.2, .26, 0)], [.012, .012, .006], '#fff', seg=5); [k.tube([(-.13 + t * .3, -.13 + t * .34, 0), (-.13 + t * .3 + s * .11 * sin(.5 + t * 2.4), -.06 + t * .36, 0)], [.03, .006], ('#4a9af0', '#6fc0ff')[i % 2], sub=1, seg=5) for i, t in enumerate(np.linspace(0, 1, 13)) for s in (-1, 1)]   # Feder
@prop
def z3(k): [k.ball((.17 if i != 2 else .2, .06, .02), '#ff7a2e', cos(a) * .13, sin(a) * .13 + .02, 0, seg=10) if 0 else k.tube([(0, 0, 0), (cos(a) * .2, sin(a) * .2, 0), (cos(a) * .27, sin(a) * .27, 0)], [.06, .075, .004], ('#ff7a2e', '#ffa03c')[i % 2], seg=6, sub=2) for i, a in enumerate(np.linspace(-.25, pi + .25, 5))]; k.tube([(0, 0, 0), (0, -.24, 0)], .014, '#b5532a', sub=1, seg=5)   # Ahornblatt
@prop
def z4(k): [k.ball((.055, .03, .055), ('#9a6a42', '#b5814f')[i % 2], cos(i * 2.4) * r, -.2 + i * .0095, sin(i * 2.4) * r, seg=7) for i, r in enumerate(.155 * np.sin(np.linspace(.6, 3.0, 44)))]; k.ball((.1, .2, .1), '#7a4f30', seg=10)   # Zapfen
@prop
def z5(k): k.lathe([(.07, -.22), (.055, 0)], '#fff3d0'); k.lathe([(.05, -.03), (.21, -.05), (.2, .02), (.12, .14), (.001, .18)], '#ffcf2e', rough=.08, em=.25, emn=1.4)   # Goldpilz
@prop
def z6(k): k.ball((.13, .17, .13), '#c98a3c', 0, -.04, 0, rough=.12); k.lathe([(.15, .03), (.15, .09), (.08, .17), (.001, .18)], '#7a5230', mat='carpet'); k.tube([(0, .16, 0), (.03, .27, 0)], .018, '#7a5230', sub=1, seg=6)   # Eichel
@prop
def z7(k): [k.torus(.17 - i * .035, .05 - i * .005, ('#e8a86a', '#c97a4a')[i % 2], z=.02 + i * .025, face='z') for i in range(4)]; k.ball(.05, '#ffd9a0', 0, 0, .13, seg=10); k.ball((.12, .05, .06), '#e8a86a', .13, -.17, .02, seg=10)   # Schneckenhaus
@prop
def z8(k): [k.tube([(0, -.18, 0), (sin(a) * .17, .05, .05), (sin(a) * .23, .02 + cos(a) * .19, 0)], [.03, .05, .03], ('#ffc9d9', '#ff9fbd')[i % 2], seg=6, sub=4, rough=.25) for i, a in enumerate(np.linspace(-1.15, 1.15, 8))]; k.box(.16, .07, .06, '#ff9fbd', .02, 0, -.23, 0)   # Muschel
@prop
def z9(k): [k.tube([(0, 0, 0), (cos(a) * .25, sin(a) * .25, 0)], [.1, .03], '#ff9a4a', sub=1, seg=8, mat='carpet') or [k.ball(.018, '#ffe0b0', cos(a) * r, sin(a) * r, .1 - r * .28, seg=6) for r in (.06, .13, .2)] for a in np.arange(pi / 2, 7.8, 2 * pi / 5)]   # Seestern
@prop
def z10(k):                                                                                                                        # Flaschenpost
    with k.at(rz=-.9): k.lathe([(.001, -.26), (.12, -.26), (.13, -.22), (.13, .06), (.05, .16), (.05, .26)], '#7fdcc0', rough=.03); k.cyl(.045, .09, '#b5814f', y=.24, seg=10); k.cyl(.075, .24, '#fff3d0', y=-.2, z=.07, seg=10)
@prop
def z11(k): k.ball((.24, .07, .2), '#c9a6e8', 0, -.1, 0, rough=.3); k.ball(.11, '#fffaf5', 0, .02, .02, rough=.02, em=.12, emn=.8)   # Perle
@prop
def z12(k):                                                                                                                        # Knopf
    with k.at(rx=1.25): k.cyl(.22, .06, '#ff5f8f', y=-.03, rough=.12, seg=26); k.torus(.19, .025, '#ff8fb0', y=.03); [k.cyl(.035, .02, '#7a1f40', x=x, y=.025, z=z, seg=10) for x in (-.06, .06) for z in (-.06, .06)]
@prop
def z13(k):                                                                                                                        # Schlüssel
    with k.at(rz=.7): k.torus(.1, .032, '#ffcf3a', y=.16, face='z', mat='metal', rough=.2); k.tube([(0, .07, 0), (0, -.28, 0)], .028, '#ffcf3a', sub=1, seg=8, mat='metal', rough=.2); [k.box(.11, .045, .04, '#ffcf3a', .01, .06, y, 0, mat='metal', rough=.2) for y in (-.28, -.18)]
@prop
def z14(k): k.ball(.19, '#4ac0f0', rough=.02, em=.05, emn=.4); [k.tube([(cos(a) * .17, -.09, sin(a) * .17), (cos(a + .9) * .195, .02, sin(a + .9) * .195), (cos(a + 1.8) * .16, .11, sin(a + 1.8) * .16)], .02, c, seg=5, rough=.05) for a, c in ((0, '#fff'), (2.1, '#ff5f8f'), (4.2, '#ffe14a'))]   # Murmel
@prop
def z15(k):                                                                                                                        # Glücksmünze
    with k.at(rx=1.25): k.cyl(.21, .05, '#ffc62e', y=-.025, mat='metal', rough=.2, seg=26); k.torus(.19, .02, '#ffe07a', y=.025, mat='metal'); k.ball((.06, .02, .05), '#fff0b0', 0, .03, .03, seg=10); [k.ball((.025, .015, .03), '#fff0b0', x, .03, z, seg=8) for x, z in ((-.08, -.03), (-.03, -.07), (.03, -.07), (.08, -.03))]
@prop
def stock(k): k.tube([(-.45, 0, 0), (-.1, .05, .02), (.2, -.01, 0), (.48, .06, 0)], [.045, .05, .045, .03], '#9a6a42', seg=8, mat='wood'); k.tube([(.1, .02, 0), (.22, .18, .03)], [.03, .015], '#9a6a42', sub=1, seg=6)
@prop
def erde(k): k.lathe([(.62, 0), (.45, .16), (.2, .3), (.001, .33)], '#8a5a3c', mat='carpet', rough=1); [k.ball(.09, '#6f452c', cos(a) * .55, .06, sin(a) * .55, seg=7) for a in np.arange(0, 6.2, .9)]
if __name__ == '__main__':
    A, rng, off, idx = [], {}, 0, 0
    for n, f in P.items():
        k = Kit(); f(k); m = k.merge(); v = m['v']
        # weiche Abschattung nach unten und innen ersetzt vorberechnetes Licht
        if n in ('baum', 'herbst', 'kirsche', 'birke', 'tanne', 'strauch', 'palme'): h = (v[:, 1] - v[:, 1].min()) / max(1e-6, np.ptp(v[:, 1])); dn = np.clip(.72 + .28 * m['n'][:, 1], 0, 1); m['c'] = m['c'] * (.62 + .38 * h)[:, None] * dn[:, None]
        elif n.startswith('haus') or n in ('eiswagen', 'korb', 'brunnen', 'bank'): m['c'] = m['c'] * np.clip(.78 + .3 * m['n'][:, 1:2] + .22 * m['n'][:, 2:3], .5, 1)
        rng[n] = [idx, m['f'].size, *[round(float(x), 3) for x in v.min(0)], *[round(float(x), 3) for x in v.max(0)], off]; m['f'] = m['f'].copy(); assert len(v) < 65536, n
        off += len(v); idx += m['f'].size; A.append(m); print(n, len(v), m['f'].size // 3, end=' | ')
    M = {q: np.concatenate([m[q] for m in A]) for q in A[0]}; print('\n', len(P), 'Dinge', len(M['v']), 'Ecken', write(sys.argv[1], M, dict(ranges=rng, local=1), local=True) // 1024, 'KB')
