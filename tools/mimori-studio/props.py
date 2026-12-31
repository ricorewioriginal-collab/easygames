#!/usr/bin/env python3
"""Bewegliche Dinge: Essen, Möbel, Accessoires, Spielsachen – alles in einer Datei mimori/assets/props.bin (Bereiche je Name)."""
import sys, numpy as np
from kit import Kit, write
import rooms as Z
pi = np.pi; cos, sin = np.cos, np.sin; R = np.random.default_rng(11); P = {}
def prop(f): P[f.__name__.rstrip('_')] = f; return f
def ring(n, r, y=0, o=0): return [(cos(o + i * 2 * pi / n) * r, y, sin(o + i * 2 * pi / n) * r) for i in range(n)]
# ---------------- Essen (rund 0,5 Einheiten groß, Mitte bei 0) ----------------
@prop
def f_beere(k):
    k.lathe([(.001, -.27), (.10, -.22), (.21, -.02), (.23, .10), (.16, .20), (.001, .22)], '#f0304a', rough=.25)
    for i in range(26): a = i * 2.4; t = (i + .5) / 26; y = -.2 + .36 * t; r = np.interp(y, [-.27, -.22, -.02, .1, .2], [0, .10, .21, .23, .16]); k.ball((.014, .02, .014), '#ffe28a', cos(a) * r, y, sin(a) * r, seg=6)
    for i in range(6):
        with k.at(0, .2, 0, ry=i * pi / 3, rz=-.25): k.ball((.12, .018, .05), '#4caf50', .11, 0, 0, seg=8, mat='leaf')
    k.tube([(0, .2, 0), (.02, .32, 0)], .018, '#3f8f45', seg=6, sub=1)
@prop
def f_apfel(k): k.lathe([(.001, -.17), (.07, -.21), (.18, -.17), (.26, .0), (.24, .14), (.13, .21), (.05, .17), (.001, .13)], '#e8323c', rough=.15); k.tube([(0, .12, 0), (.03, .30, 0)], .018, '#6d4026', seg=6, sub=1); k.ball((.1, .018, .05), '#5bbf4e', .12, .27, 0, seg=10, mat='leaf')
@prop
def f_banane(k): k.tube([(-.30, .14, 0), (-.18, -.08, 0), (.04, -.14, 0), (.26, -.02, 0), (.33, .13, 0)], [.03, .085, .10, .085, .035], '#ffd93b', seg=10, rough=.45); k.ball(.035, '#6b4a1e', -.31, .16, 0); k.tube([(.33, .12, 0), (.36, .22, 0)], .028, '#9a8a2a', sub=1, seg=6)
@prop
def f_karotte(k):
    with k.at(rz=-.7):
        k.lathe([(.001, -.36), (.05, -.28), (.11, 0), (.14, .16), (.09, .22), (.001, .22)], '#ff8a24', rough=.5); [k.torus(np.interp(y, [-.28, 0, .16], [.05, .11, .14]), .006, '#d96a10', y=y) for y in (-.15, -.02, .1)]
        for i in range(5): a = i * 1.26; k.tube([(0, .2, 0), (cos(a) * .06, .36, sin(a) * .06), (cos(a) * .15, .48, sin(a) * .15)], [.02, .03, .012], '#4fae4a', seg=6, mat='leaf')
@prop
def f_kuchen(k): k.cyl(.27, .22, '#ffcf95', y=-.2, mat='carpet'); k.cyl(.275, .05, '#fff', y=-.11, b=.02); k.lathe([(.001, .13), (.24, .13), (.285, .08), (.29, 0), (.27, -.0)], '#ff8fb5', rough=.25); [k.ball((.035, .06 + .03 * (i % 3), .03), '#ff8fb5', x, -.02 - .02 * (i % 3), z, seg=8, rough=.25) for i, (x, y, z) in enumerate(ring(13, .275))]; [k.ball(.045, '#fff', x, .15, z, seg=10, rough=.4) for x, y, z in ring(7, .18)]; k.ball(.065, '#e8223f', 0, .19, 0, rough=.1); k.tube([(0, .24, 0), (.04, .34, 0)], .008, '#4caf50', sub=1, seg=5)
@prop
def f_donut(k):
    with k.at(rx=1.0):
        k.torus(.19, .11, '#d99a55', mat='carpet'); k.torus(.19, .108, '#ff7fb6', y=.026, rough=.15)
        for i in range(26):
            a, b = R.uniform(0, 6.3), R.uniform(-.06, .06)
            with k.at(cos(a) * (.19 + b), .118 + .012 - abs(b) * .3, sin(a) * (.19 + b), ry=R.uniform(0, 6)): k.box(.045, .014, .014, ['#fff', '#ffe14a', '#36c7ff', '#7dea6a'][i % 4], .006)
@prop
def f_pizza(k):
    with k.at(rx=.9):
        n = 14; a = np.linspace(-.42, .42, n); v = [(0, .03, .34)] + [(sin(t) * .62, .03, .34 - cos(t) * .62) for t in a]; k.add(v, [(0, 1, 0)] * (n + 1), [(0, i, i + 1) for i in range(1, n)], '#ffc83d', rough=.35, mat='plaster'); v2 = [(x, 0, z) for x, y, z in v]; k.add(v2, [(0, -1, 0)] * (n + 1), [(0, i, i + 1) for i in range(1, n)], '#d99a4a'); k.tube([v[1], v[n // 2], v[n]], .055, '#d9963f', mat='carpet'); k.tube([v[0], v[1]], .02, '#d9963f', sub=1); k.tube([v[0], v[n]], .02, '#d9963f', sub=1)
        [k.cyl(.065, .025, '#d8362c', x=x, y=.03, z=z, seg=14, b=.01) for x, z in ((0, .06), (-.11, -.1), (.12, -.09), (.0, -.17))]; [k.ball((.03, .012, .02), '#4caf50', x, .045, z, seg=6) for x, z in ((.05, -.03), (-.06, .0), (.02, .16))]; k.tube([(.02, .03, .2), (.03, -.08, .22)], .018, '#ffd966', sub=1, seg=6)
@prop
def f_burger(k):
    k.lathe([(.001, .24), (.14, .22), (.26, .12), (.28, .05), (.24, .03), (.001, .03)], '#e0964a', rough=.3); [k.ball((.016, .01, .024), '#fff1c9', cos(a) * r, .235 - r * r * 1.8, sin(a) * r, seg=6) for a, r in [(i * 2.4, .05 + .009 * i) for i in range(16)]]
    k.torus(.23, .035, '#7bc84a', y=.02, mat='leaf'); k.cyl(.255, .035, '#e8402f', y=-.03); k.box(.42, .02, .42, '#ffc52e', .008, y=-.045); k.cyl(.27, .08, '#6e3c22', y=-.125, mat='carpet'); k.lathe([(.001, -.13), (.26, -.13), (.27, -.18), (.22, -.24), (.001, -.24)], '#e0964a')
@prop
def f_eis(k): k.lathe([(.001, -.36), (.03, -.34), (.16, .02), (.15, .03)], '#e7a657', mat='tiles', uv=2); k.ball(.175, '#ff9ec4', 0, .09, 0, rough=.5, mat='plaster'); k.ball(.155, '#fff3d6', -.02, .27, 0, rough=.5, mat='plaster'); k.ball(.13, '#8a5a3a', .02, .42, 0, rough=.5, mat='plaster'); k.ball(.05, '#e8223f', .03, .57, 0, rough=.1)
@prop
def f_sushi(k):
    for x, c in ((-.17, '#ff8a5c'), (.17, '#ff5f6d')): k.pillow(.27, .19, .42, '#fbfaf5', x, -.14, 0, mat='carpet', e=.6); k.pillow(.29, .10, .47, c, x, .03, 0, e=.6, rough=.25); [k.box(.27, .012, .02, '#ffe3d6', .004, x, .118, z) for z in (-.12, -.03, .06, .15)]; k.box(.285, .22, .08, '#1f3a2e', .02, x, -.12, 0)
@prop
def f_kaese(k):
    a = .62; v = [(0, -.14, .28), (sin(a) * .6, -.14, .28 - cos(a) * .6), (-sin(a) * .6, -.14, .28 - cos(a) * .6)]; t = [(x, .14, z) for x, y, z in v]; fc = lambda p, n, c: k.add(p, [n] * len(p), [(0, 1, 2)] + ([(0, 2, 3)] if len(p) > 3 else []), c, rough=.4)
    fc(t, (0, 1, 0), '#ffd23c'); fc(v, (0, -1, 0), '#f0a92c'); n1 = np.cross(np.subtract(v[1], v[0]), (0, 1, 0)); n1 = n1 / np.linalg.norm(n1) * np.sign(n1[0]); fc([v[0], v[1], t[1], t[0]], n1 * [1, 1, 1], '#ffc82e'); n2 = np.array([-n1[0], 0, n1[2]]); fc([v[0], v[2], t[2], t[0]], n2, '#ffc82e'); fc([v[1], v[2], t[2], t[1]], (0, 0, -1), '#f0a92c'); [k.ball((r, r * .3, r), '#e8a51f', x, .137, z, seg=12) for x, z, r in ((0, 0, .05), (.12, -.13, .06), (-.13, -.1, .045))]; [k.ball((r, r, r), '#e8a51f', n1[0] * .15 + .1 * q, y, .28 - .22 - .12 * q + .06, seg=12) for q, y, r in ((.2, .02, .055), (.9, -.05, .045))]
@prop
def f_chili(k): k.tube([(-.2, .16, 0), (-.08, .10, 0), (.08, -.04, 0), (.26, -.2, 0)], [.085, .095, .07, .01], '#e61e25', seg=12, rough=.1); k.lathe([(.09, -.03), (.06, .03), (.001, .04)], '#4caf50', x=-.21, y=.17, seg=12); k.tube([(-.21, .18, 0), (-.27, .30, 0)], .022, '#3f8f45', seg=6, sub=1)
@prop
def f_brokkoli(k): k.tube([(0, -.26, 0), (0, .02, 0)], [.09, .11], '#a9d673', sub=1, seg=10); [k.ball(r, '#3f9d45', x, y, z, mat='leaf', rough=.95) for x, y, z, r in ((0, .16, 0, .17), (.16, .07, .03, .13), (-.16, .07, 0, .13), (.02, .07, .15, .12), (0, .06, -.14, .12), (.1, .2, .06, .1), (-.09, .2, -.04, .1))]
@prop
def f_melone(k):
    n = 15; a = np.linspace(pi, 2 * pi, n)
    for z, s in ((.06, 1), (-.06, -1)):
        for r, c, e in ((.36, '#2f9d4a', 0), (.325, '#eafbd0', .002), (.30, '#ff4a5e', .004)): k.add([(0, .16, z + s * e)] + [(cos(t) * r, .16 + sin(t) * r, z + s * e) for t in a], [(0, 0, s)] * (n + 1), [(0, i, i + 1) for i in range(1, n)], c, rough=.3)
        [k.ball((.014, .024, .006), '#2a1a1a', x, y, z + s * .005, seg=6) for x, y in ((-.14, .08), (.0, .0), (.14, .08), (-.07, -.03), (.07, .06))]
    q = [(cos(t) * .36, .16 + sin(t) * .36) for t in a]; k.add([(x, y, z) for x, y in q for z in (.06, -.06)], [(x / .36, (y - .16) / .36, 0) for x, y in q for z in (0, 1)], [(2 * i, 2 * i + 1, 2 * i + 2) for i in range(n - 1)] + [(2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n - 1)], '#2f9d4a', rough=.3); k.box(.72, .01, .12, '#ff4a5e', .003, y=.153)
@prop
def f_keks(k):
    with k.at(rx=1.1): k.cyl(.27, .08, '#d9984f', y=-.04, mat='carpet', b=.035); [k.ball((.035, .025, .035), '#4a2a1c', x, .04, z, seg=8) for x, z in ((0, 0), (.13, .06), (-.12, .08), (.05, -.15), (-.13, -.09), (.17, -.07), (-.02, .17))]
@prop
def f_fisch(k): k.ball((.30, .16, .09), '#5fb0ea', rough=.2); k.ball((.22, .08, .075), '#e8f6ff', -.02, -.06, .02, rough=.2); [k.tube([(.26, 0, 0), (.42, s * .15, 0)], [.05, .07], '#3f86cf', sub=1, seg=8) for s in (-1, 1)]; k.ball((.1, .08, .02), '#3f86cf', .02, .16, 0); k.ball(.035, '#fff', -.18, .04, .075); k.ball(.02, '#111', -.19, .04, .10)
@prop
def f_ei(k): k.ball((.30, .035, .27), '#ffffff', 0, -.02, 0, rough=.2); k.ball((.13, .035, .11), '#ffffff', .2, -.02, .12, rough=.2); k.ball((.115, .09, .115), '#ffb81f', 0, .02, 0, rough=.1)
@prop
def f_brezel(k): k.tube([(-.02, -.05, .04), (.18, -.22, .03), (.33, -.02, 0), (.20, .20, 0), (.02, .10, 0), (-.13, -.12, 0), (-.20, -.2, .03)], [.04, .055, .06, .065, .05, .045, .035], '#b5692a', seg=10, rough=.2); k.tube([(.02, -.05, -.02), (-.18, -.22, -.0), (-.33, -.02, 0), (-.20, .20, 0), (-.02, .10, 0), (.13, -.12, 0), (.20, -.2, .03)], [.04, .055, .06, .065, .05, .045, .035], '#b5692a', seg=10, rough=.2); [k.box(.025, .025, .025, '#fff', .006, x, y, .06) for x, y in ((.31, .02), (.24, .17), (-.24, .17), (-.31, 0), (.27, -.12), (-.26, -.13), (.1, .15), (-.1, .16))]
@prop
def f_currywurst(k): k.box(.62, .09, .36, '#fff', .03, y=-.16); [k.cyl(.095, .11, '#a94a24', x=-.2 + .14 * i, y=-.1 + .02 * (i % 2), z=.05 * (-1) ** i, seg=14, rough=.25) for i in range(4)]; [k.ball((.13, .05, .11), '#d8291c', -.15 + .15 * i, .03, .02 * (-1) ** i, rough=.1) for i in range(3)]; [k.ball(.014, '#ffb52e', R.uniform(-.24, .22), .085, R.uniform(-.09, .09), seg=5) for _ in range(12)]; k.tube([(.12, .05, 0), (.26, .3, .05)], .012, '#ffe14a', sub=1, seg=6)
@prop
def f_doener(k): k.lathe([(.001, -.28), (.2, -.2), (.3, .02), (.29, .06)], '#e6b06a', arc=.5, mat='carpet', seg=24); k.lathe([(.27, .04), (.28, .0), (.18, -.2), (.001, -.26)], '#d09a55', arc=.5, z=-.11, seg=24); [k.tube([(-.22 + .055 * i, .03, -.06), (-.2 + .055 * i, .15 + .05 * (i % 3), -.05)], .035, ['#8a4a28', '#a35a30', '#74c04a', '#e8402f', '#a35a30', '#9b59b6', '#8a4a28', '#74c04a', '#a35a30'][i], seg=7, sub=1) for i in range(9)]; k.tube([(-.2, .15, -.02), (-.05, .19, .0), (.08, .15, 0), (.2, .19, 0)], .022, '#fffdf4', rough=.15)
@prop
def f_lolli(k):
    k.cyl(.018, .42, '#fff', y=-.42, seg=8)
    with k.at(0, .1, 0, rx=pi / 2): k.cyl(.21, .08, '#ff6fae', y=-.04, b=.035, rough=.08, seg=30); k.tube([(cos(t) * t * .0145, .045, sin(t) * t * .0145) for t in np.linspace(.5, 13, 40)], .017, '#fff', sub=1, seg=6, rough=.1)
@prop
def f_saft(k): k.box(.32, .44, .22, '#ff9d2e', .025, y=-.24, rough=.3); k.box(.325, .18, .225, '#fff', .02, y=-.1); k.ball((.07, .07, .012), '#ff9d2e', 0, -.01, .115); k.tube([(.06, .2, 0), (.06, .32, 0), (.16, .38, 0)], .016, '#ff4f6d', sub=1, seg=7)
@prop
def f_bubbletea(k): k.lathe([(.001, -.28), (.13, -.28), (.15, -.26), (.19, .16), (.18, .16)], '#d9a6e8', rough=.12); k.lathe([(.2, .15), (.2, .19), (.17, .27), (.08, .31), (.001, .32)], '#ffffff', rough=.1); [k.ball(.033, '#2d1a26', cos(a) * r, -.24 + .045 * (i % 3), sin(a) * r, seg=8, rough=.1) for i, (a, r) in enumerate([(i * 2.4, .135) for i in range(16)])]; k.tube([(.03, .28, 0), (.09, .52, 0)], .032, '#ff6fae', sub=1, seg=9)
@prop
def f_milch(k): k.lathe([(.001, -.28), (.15, -.28), (.16, -.26), (.16, .04), (.07, .17), (.07, .27), (.085, .3), (.001, .3)], '#fbfdff', rough=.08); k.cyl(.09, .05, '#4a8ae8', y=.28, seg=16); k.box(.2, .15, .03, '#4a8ae8', .01, 0, -.16, .145)
@prop
def f_kiwi(k):
    with k.at(rx=1.1): k.ball((.24, .16, .24), '#8a6a3a', 0, -.05, 0, mat='carpet'); k.cyl(.225, .02, '#8fd03c', y=.03, seg=26); k.cyl(.07, .025, '#f4ffd8', y=.032, seg=16); [k.ball((.012, .008, .024), '#1f1a14', cos(a) * .11, .055, sin(a) * .11, seg=5) for a in np.arange(0, 6.2, .42)]
# ---------------- 24 Einrichtungsstücke (Boden y=0; Wandstücke Mitte bei 0, hinten z=0) ----------------
@prop
def d0(k): Z.plant(k, 0, 0, 1.15, '#ff9f7a'); [Z.flower(k, x, z, c, .9, .55) for x, z, c in ((.1, .1, '#ff7fa5'), (-.15, 0, '#fff'), (0, -.15, '#ffd24a'))]
@prop
def d1(k): Z.frame(k, -.5, .1, .9, 1.1, '#ffd36e', 'moon', 0); Z.frame(k, .55, .25, .8, .8, '#ff8fb0', 'paw', 0); Z.frame(k, .5, -.55, .6, .6, '#8be0cf', 'heart', 0)
@prop
def d2(k): Z.string_lights(k, -1.9, 1.9, .4, .06, .3, 13)
@prop
def d3(k): Z.rug(k, 0, 0, 1.25, ['#8c7ae6', '#fff', '#ffd36e', '#fff'])
@prop
def d4(k): Z.cabinet(k, 0, 0, 1.7, .8, .75, '#5a7bd8'); k.box(1.6, .95, .65, '#7fd6f5', .05, y=.82, rough=.05, em=.12, emn=.9); k.box(1.66, .1, .72, '#2f3f66', .03, y=1.74); k.box(1.55, .1, .62, '#f3dfa5', .03, y=.84, mat='carpet'); [(k.ball((.13, .09, .05), c, x, y, .33, rough=.2, em=.1, emn=.4), k.ball((.05, .08, .02), c, x - .15, y, .33), k.ball(.018, '#111', x + .07, y + .02, .375, seg=6)) for c, x, y in (('#ff8a3c', .3, 1.35), ('#ffe14a', -.35, 1.5), ('#ff6fae', -.1, 1.1))]; [k.tube([(x, .9, .3), (x + .06, 1.1, .32), (x - .03, 1.35, .31)], [.03, .015], '#45b86a', seg=6) for x in (-.62, .6, .5)]
@prop
def d5(k): k.box(1.7, 1.35, .6, '#c9c2d0', .08, mat='brick', uv=1.5); k.box(1.95, .14, .8, '#8a5a3e', .04, y=1.35, mat='wood'); k.box(1.0, .85, .1, '#1d1418', .03, y=.12, z=.28); [k.lathe([(.001, 0), (r, .08), (.001, h)], c, x=x, y=.22, z=.36, seg=10, em=1.5, emn=3.5) for x, r, h, c in ((0, .16, .55, '#ff9a2e'), (-.22, .11, .38, '#ff7a1e'), (.22, .12, .42, '#ffc04a'))]; k.tube([(-.35, .2, .36), (.35, .22, .36)], .07, '#6d4026', sub=1, mat='wood'); k.box(.75, 1.4, .45, '#c9c2d0', .06, y=1.47, mat='brick', uv=1.5)
@prop
def d6(k):
    k.torus(.5, .03, '#f0c04f', y=.0); [(k.tube([(x, 0, z), (x, -y, z)], .008, '#ddd', sub=1, seg=4), k.ball(r, c, x, -y - r, z, em=.3, emn=1.8, rough=.3)) for (x, _, z), y, r, c in zip(ring(6, .5), (.5, .9, .6, 1.1, .7, .95), (.11, .09, .13, .1, .09, .12), ('#ffe08a', '#ff9bb5', '#8fd3ff', '#ffe08a', '#b6f29b', '#c7a6ff'))]; k.tube([(0, .8, 0), (0, 0, 0)], .01, '#ddd', sub=1)
@prop
def d7(k): k.cyl(.62, .09, '#c98f5a', y=.82, mat='wood', seg=32); k.cyl(.08, .82, '#fff'); k.cyl(.36, .06, '#fff'); [k.box(.55, .1, .55, c, .05, x=s * 1.05, y=.5) or [k.cyl(.035, .5, '#c98f5a', x=s * 1.05 + a, z=b, seg=8) for a in (-.2, .2) for b in (-.2, .2)] or k.box(.1, .7, .5, c, .05, x=s * 1.28, y=.55) for s, c in ((-1, '#ff8a79'), (1, '#36a39b'))]
@prop
def d8(k): k.tube([(0, 2.7, 0), (0, 2.0, 0)], .03, '#d8a545', sub=1); [k.torus(.75 * cos(t), .035, '#e0b074', y=1.25 + .75 * sin(t)) for t in np.linspace(-.9, .9, 9)]; [k.tube([(cos(a) * .75 * cos(t), 1.25 + .75 * sin(t), sin(a) * .75 * cos(t)) for t in np.linspace(-1.2, 1.45, 9)], .03, '#e0b074', sub=1, seg=6) for a in np.arange(2.6, 7.0, .45)]; k.pillow(1.2, .4, 1.1, '#ff9bb5', y=.62, e=.8, mat='fabric')
@prop
def d9(k): Z.floorlamp(k, 0, 0, '#8be0cf', 2.7)
@prop
def d10(k): Z.books_shelf_unit(k, 0, 0, 1.5, 2.7, '#c98f5a', 3, 9)
@prop
def d11(k): k.lathe([(.001, .05), (.8, .05), (1.0, .2), (1.02, .45), (.85, .5), (.72, .35), (.001, .3)], '#ff9bb5', mat='carpet', seg=34); k.pillow(1.4, .3, 1.4, '#fff3e6', y=.28, e=.9, mat='carpet')
@prop
def d12(k): Z.cabinet(k, 0, 0, 2.0, .6, .6, '#fff'); k.box(1.7, 1.0, .09, '#15151f', .05, y=.72, rough=.1); k.box(1.58, .88, .02, '#7a5cff', .02, y=.78, z=.045, em=.6, emn=1.8); k.ball((.22, .22, .01), '#ffe14a', -.35, 1.3, .055, em=.8, emn=2); k.box(.5, .1, .28, '#e9e9f2', .05, .5, .6, .15)
@prop
def d13(k): Z.cabinet(k, 0, 0, 1.2, .75, .8, '#a8623b'); k.box(1.0, .14, .72, '#ff7f6e', .05, y=.75); k.cyl(.3, .03, '#17171f', x=-.12, y=.89, seg=32, rough=.15); k.cyl(.1, .035, '#ffd36e', x=-.12, y=.89, seg=18); k.tube([(.34, .92, -.22), (.34, 1.0, -.2), (.12, .97, .1)], .02, '#dfe2ea', mat='metal')
@prop
def d14(k): k.box(.8, .45, .6, '#8c7ae6', .06); k.box(.86, .07, .66, '#ffd36e', .03, y=.43); k.cyl(.2, .05, '#ff9bb5', y=.5); k.lathe([(.001, 0), (.17, 0), (.03, .28), (.001, .28)], '#ff6fae', y=.55); k.ball(.08, '#ffe3cc', 0, .9, 0); k.tube([(0, .8, 0), (.2, .92, 0)], .02, '#ffe3cc', sub=1, seg=6); k.tube([(0, .8, 0), (-.18, .7, 0)], .02, '#ffe3cc', sub=1, seg=6); k.torus(.06, .02, '#f0c04f', .5, .25, 0, 'x')
@prop
def d15(k): Z.plant(k, -.45, 0, .8, '#5a7bd8', '#4fae55', n=8); Z.plant(k, .4, .1, .6, '#ffd36e', '#7cc957', n=8); Z.plant(k, 0, .5, .45, '#ff8a79', '#3f9d6a', n=7)
@prop
def d16(k): k.box(1.3, .7, .8, '#ffb84a', .08, mat='wood'); [k.ball(r, c, x, .74, z, rough=.4) for r, c, x, z in ((.2, '#ff4f6d', -.35, 0), (.18, '#36c7ff', .1, .15))]; k.box(.28, .28, .28, '#7dea6a', .04, .42, .62, 0); k.ball(.17, '#c98f5a', -.05, .85, -.15, mat='carpet'); [k.ball(.06, '#c98f5a', -.05 + s * .13, .99, -.15) for s in (-1, 1)]; k.ball((.18, .18, .015), '#fff', 0, .35, .41)
@prop
def d17(k): k.pillow(1.3, .45, 1.3, '#36a39b', e=.7, mat='fabric'); k.pillow(1.0, .4, 1.0, '#ffd36e', .1, .4, .05, e=.7, mat='carpet'); k.ball(.06, '#fff', .1, .8, .05)
@prop
def d18(k): k.tube([(0, 1.6, 0), (0, .3, 0)], .012, '#ddd', sub=1, seg=5); [k.ball((r, r * .8, r), '#ffffff', x, y, z, mat='cloud', em=.35, emn=1.8) for x, y, z, r in ((0, 0, 0, .4), (.4, -.05, .05, .3), (-.42, -.05, 0, .32), (.15, .16, .1, .28), (-.2, .13, -.05, .3))]; [k.ball((.03, .06, .03), '#7fc8ff', x, -.45 - .1 * (i % 2), 0, em=.4, emn=2) for i, x in enumerate((-.35, -.1, .15, .4))]
@prop
def d19(k):
    k.tube([(0, 1.4, 0), (0, .4, 0)], .012, '#ddd', sub=1, seg=5); k.ball(.42, '#cfd3e6', rough=.05, mat='metal')
    for i in range(-3, 4):
        r = cos(i * .4) * .43; n = max(4, int(17 * cos(i * .4)))
        for j in range(n):
            a = j * 2 * pi / n
            with k.at(cos(a) * r, sin(i * .4) * .43, sin(a) * r, ry=-a + pi / 2, rx=0): k.box(.12, .13, .02, ['#ffffff', '#ff9be0', '#8fe3ff', '#fff2a8'][(i * 3 + j) % 4], .005, y=-.065, em=.15, emn=.9, rough=.03)
@prop
def d20(k): k.box(1.4, 2.1, .5, '#a8623b', .05, mat='wood'); k.box(1.2, 1.85, .05, '#ffe9c4', .02, y=.13, z=.23, em=.1, emn=.8); [k.box(1.2, .05, .2, '#a8623b', .01, y=y, z=.3) for y in (.7, 1.35)]; [k.lathe([(.001, 0), (.1, 0), (.03, .06), (.03, .16), (.13, .28), (.15, .42), (.13, .42), (.001, .25)], c, x=x, y=y, z=.33, seg=16, rough=.12, mat='metal') for x, y, c in ((-.35, .75, '#ffc93c'), (.05, .75, '#e0e4ee'), (.42, .75, '#e0954f'), (-.2, 1.4, '#ffc93c'), (.25, 1.4, '#ffc93c'), (0, .15, '#ffc93c'))]
@prop
def d21(k): k.box(1.6, 1.1, .06, '#d9a56a', .03, y=-.55, z=.04, mat='carpet'); k.box(1.72, .08, .1, '#8a5a3e', .02, y=.53, z=.05); k.box(1.72, .08, .1, '#8a5a3e', .02, y=-.61, z=.05); [k.box(w, h, .015, c, .003, x, y, .085) or k.ball(.035, '#ff4f6d', x, y + h - .05, .1) for w, h, c, x, y in ((.4, .4, '#ffe14a', -.5, -.05), (.38, .3, '#8fe3ff', .05, .1), (.4, .42, '#ff9bb5', .52, -.02), (.5, .28, '#fff', -.25, -.45), (.34, .3, '#b6f29b', .4, -.45))]
@prop
def d22(k): k.cyl(.3, .08, '#8a5a3e', mat='wood'); k.cyl(.05, .4, '#8a5a3e'); k.ball(.42, '#4b8fe0', 0, .9, 0, rough=.3); [k.ball((r, r * .7, r), '#5fc27a', sin(a) * cos(b) * .31, .9 + sin(b) * .31, cos(a) * cos(b) * .31) for a, b, r in ((.3, .4, .16), (-.7, -.2, .17), (1.3, .1, .15), (2.6, .2, .18), (3.8, -.3, .16))]; k.torus(.5, .025, '#f0c04f', y=.9, face='z', arc=.6)
@prop
def d23(k): k.box(1.2, .1, 1.0, '#cbb79a', .04, mat='carpet'); [k.cyl(.12, h, '#e6cfa3', x=x, z=z, mat='fabric') for x, z, h in ((-.35, -.2, 1.1), (.35, .15, 1.7), (.3, -.3, .9))]; k.box(.7, .1, .65, '#ff9bb5', .05, -.35, 1.1, -.2, mat='carpet'); k.box(.7, .1, .65, '#8be0cf', .05, .35, 1.7, .1, mat='carpet'); k.box(.6, .5, .55, '#cbb79a', .08, .3, .55, -.2, mat='carpet'); k.tube([(-.55, 1.1, .1), (-.55, .75, .1)], .01, '#fff', sub=1, seg=5); k.ball(.08, '#ffd36e', -.55, .7, .1)
# ---------------- Accessoires. Kopf: 0 = Scheitel, Kopfhalbmesser 0,7; Gesicht: 0 = zwischen den Augen; Hals/Rücken: 0 = Halsmitte ----------------
G = '#ffc93c'
@prop
def a1(k): k.torus(.40, .055, '#e8414f', y=.0, rough=.4); k.ball((.13, .12, .12), G, 0, -.12, .42, rough=.1, mat='metal'); k.box(.17, .02, .06, '#7a4a10', .008, 0, -.17, .5); k.torus(.125, .012, '#ffe9a0', 0, -.12, .42)
@prop
def a2(k): [k.ball((.24, .16, .09), '#ff5f9c', s * .22, .06, .12, mat='fabric', rough=.5) or k.ball((.1, .07, .05), '#e0417f', s * .16, .06, .18) or k.tube([(0, .03, .12), (s * .16, -.13, .2)], [.05, .08], '#ff5f9c', sub=1) for s in (-1, 1)]; k.ball((.09, .10, .09), '#ffd36e', 0, .06, .16, rough=.2)
@prop
def a3(k):
    k.lathe([(.36, 0), (.38, .0), (.39, .16), (.36, .16), (.34, .0)], G, y=-.05, seg=36, rough=.12, mat='metal'); [k.lathe([(.075, 0), (.05, .12), (.001, .26)], G, x=x, y=.08, z=z, seg=8, rough=.12, mat='metal') or k.ball(.045, c, x, .36, z, rough=.05) for (x, _, z), c in zip(ring(7, .36), ['#ff4f6d', '#4fc3ff', '#5dff9b'] * 3)]; [k.ball(.04, '#ff4f6d', x * 1.06, .03, z * 1.06, rough=.03) for x, _, z in ring(7, .37, 0, .45)]
@prop
def a4(k): [k.box(.40, .32, .07, '#17131f', .11, s * .31, -.17, .22, seg=3, rough=.03) or k.box(.12, .035, .01, '#8fd3ff', .004, s * .31 - .06, .05, .262, rough=.03, em=.2, emn=.2) or k.tube([(s * .5, 0, .22), (s * .66, .02, .0), (s * .70, .0, -.35)], .025, '#17131f', seg=6) for s in (-1, 1)]; k.tube([(-.13, .03, .24), (0, .07, .26), (.13, .03, .24)], .028, '#17131f', seg=7)
@prop
def a5(k): k.lathe([(.001, 0), (.62, .0), (.63, .03), (.42, .06), (.34, .15), (.2, .6), (.08, .95), (.001, 1.02)], '#5b3fc4', y=-.06, mat='fabric', seg=36); k.lathe([(.40, .08), (.385, .19)], G, y=-.06, seg=36, rough=.2); [k.ball((.05, .05, .02), '#ffe14a', cos(a) * (.40 - .3 * y), y, sin(a) * (.40 - .3 * y), em=.4, emn=1.5) for a, y in ((1.5, .3), (.9, .5), (2.2, .52), (1.6, .7), (.4, .28), (2.8, .3))]
@prop
def a6(k): k.torus(.44, .04, '#4caf50', y=.0, mat='leaf'); [[k.ball((.07, .03, .07), c, x + cos(b) * .07, .05, z + sin(b) * .07, seg=8) for b in np.arange(0, 6.2, 1.257)] and k.ball(.045, '#ffd54a', x, .08, z, seg=8) for (x, _, z), c in zip(ring(9, .44), ['#ff7fa5', '#fff', '#c58bff'] * 3)]
@prop
def a7(k): k.torus(.40, .12, '#e8414f', y=.02, mat='carpet'); k.box(.22, .62, .09, '#e8414f', .04, .20, -.62, .42, mat='carpet'); [k.box(.225, .07, .095, '#fff', .01, .20, y, .42, mat='carpet') for y in (-.55, -.40, -.25)]
@prop
def a8(k): k.torus(.74, .05, '#2b2740', y=-.66, face='z', arc=.5, rough=.3); [k.ball((.13, .24, .24), '#ff4f8b', s * .74, -.66, 0, rough=.25) or k.ball((.09, .19, .19), '#2b2740', s * .66, -.66, 0, mat='fabric') or k.torus(.14, .022, '#36e0ff', s * .86, -.66, 0, 'x', em=.8, emn=2.5) for s in (-1, 1)]
@prop
def a9(k): k.lathe([(.001, .34), (.24, .33), (.33, .24), (.36, .05), (.72, -.02), (.73, -.04), (.36, .0)], '#ecc873', y=-.06, mat='fabric', seg=40); k.lathe([(.365, .05), (.345, .17)], '#ff6b6b', y=-.06, seg=36); k.ball((.12, .05, .08), '#ff6b6b', .33, .06, .14)
@prop
def a10(k): k.torus(.62, .035, '#e6ecf7', y=-.17, mat='metal', rough=.05); [k.ball((r, r * 1.3, r * .6), c, sin(a) * .64, -.13, cos(a) * .64, rough=.02, seg=8, em=.15, emn=.4) for a, r, c in ((0, .1, '#7fe3ff'), (.35, .06, '#fff'), (-.35, .06, '#fff'), (.65, .045, '#7fe3ff'), (-.65, .045, '#7fe3ff'))]
@prop
def a11(k): k.ball((.47, .34, .47), '#2f7bea', 0, -.08, 0, mat='fabric', rough=.7); k.ball((.36, .035, .34), '#ff5a4a', 0, -.06, .45, rough=.5); k.ball(.045, '#ff5a4a', 0, .26, 0); k.ball((.13, .11, .03), '#fff', 0, .08, .43); k.ball((.05, .05, .02), '#2f7bea', 0, .08, .465)
@prop
def a12(k): [[k.ball((.36 - i * .035, .13, .03), c, s * (.42 + .05 * i), .32 - i * .15, -.52 - .02 * i, em=.15, emn=.7, rough=.4) for i, c in enumerate(('#ff5f6d', '#ffa53c', '#ffe14a', '#5ddf7f', '#4fb0ff', '#b07bff'))] for s in (-1, 1)]
@prop
def a13(k): [k.tube([(s * .10, -.04, 0), (s * .18, .28, .04), (s * .34, .52, .08)], .02, '#3a2c4f', seg=6) or k.ball(.08, '#ff8fd0', s * .34, .54, .08, em=.4, emn=2) for s in (-1, 1)]
@prop
def a14(k): k.cyl(.026, .75, '#7a4a30', y=-.25, seg=10); k.ball(.12, '#ffe14a', 0, .58, 0, em=.6, emn=2.6, seg=8); [k.lathe([(.05, 0), (.001, .17)], '#ffe14a', x=0, y=0, seg=6) if 0 else k.ball((.05, .05, .05), '#fff', cos(a) * .2, .58 + sin(a) * .2, 0, seg=6, em=.8, emn=3) for a in np.arange(0, 6.2, 1.257)]
@prop
def a15(k): [k.ball((.27, .20, .05), '#8b3fd0', s * .29, .0, .2, rough=.3) or k.ball((.17, .13, .052), '#1b0f2a', s * .29, -.01, .215) or k.tube([(s * .5, .12, .18), (s * .68, .34, .1)], [.06, .02], G, sub=1) for s in (-1, 1)]; k.ball(.055, '#ff4f6d', 0, .10, .27, rough=.05); [k.tube([(.46 + i * .06, .14, .18), (.62 + i * .10, .52 - i * .07, .1)], [.03, .05], c, sub=1) for i, c in enumerate(('#36e0ff', '#ffe14a', '#ff6fae'))]
@prop
def a16(k): [k.tube([(s * .16, .0, .42), (0, -.26, .52)], .045, '#4a7bea' if s < 0 else '#ff4f5e', sub=1) for s in (-1, 1)]; k.ball((.17, .17, .04), G, 0, -.38, .54, mat='metal', rough=.12); k.ball((.10, .10, .045), '#fff3c0', 0, -.38, .555, rough=.2); k.ball((.05, .05, .05), '#ff4f5e', 0, -.38, .57)
@prop
def a17(k): k.ball((.50, .42, .48), '#e2334a', 0, -.08, 0, mat='carpet'); k.torus(.47, .10, '#ffffff', y=-.07, mat='carpet'); k.ball(.14, '#ffffff', 0, .40, 0, mat='carpet')
@prop
def a18(k): v = [(-.02, .2), (-.18, -.05), (-.02, -.05), (-.08, -.30), (.18, .04), (.02, .04), (.10, .2)]; k.tube([(.0, .12, .5), (-.1, -.12, .53), (.07, -.10, .53), (-.03, -.38, .53)], [.03, .055, .055, .01], '#ffe14a', sub=1, em=.8, emn=2.6); k.torus(.40, .02, '#c9ccd6', mat='metal')
@prop
def a19(k):
    k.torus(.62, .045, '#8a5a3e', y=-.16)
    for i in range(9):
        a = (i - 4) * .30
        with k.at(sin(a) * .52, -.12, -cos(a) * .12 - .05, rz=-a * .75, rx=-.12): k.ball((.085, .34, .02), ['#ff4f6d', '#ffa53c', '#ffe14a', '#5ddf7f', '#36c7ff'][abs(i - 4)], 0, .36, 0, mat='leaf'); k.ball((.05, .07, .025), '#fff', 0, .62, 0)
@prop
def a20(k): P['a11'](k); k.cyl(.02, .16, '#ddd', y=.26, seg=8); [k.ball((.2, .02, .055), c, s * .18, .43, 0, rough=.2) for s, c in ((-1, '#ffe14a'), (1, '#5dff9b'))]; k.ball(.04, '#ff4f6d', 0, .44, 0)
@prop
def a21(k): k.lathe([(.001, .42), (.14, .38), (.25, .44), (.34, .30), (.38, .04), (.40, .02)], '#8a5230', y=-.05, mat='fabric', seg=36); k.lathe([(.395, .05), (.37, .15)], '#e8414f', y=-.05, seg=36); [k.ball((.32, .03, .5), '#8a5230', s * .46, .0 + .03, 0, mat='fabric') for s in (-1, 1)]; k.ball((.68, .025, .56), '#8a5230', 0, -.04, 0, mat='fabric'); k.ball((.06, .06, .02), G, 0, .06, .40, rough=.1)
@prop
def a22(k): k.torus(.74, .10, '#eef0f7', y=-1.18, rough=.2); k.torus(.86, .06, '#eef0f7', y=-.55, face='z', rough=.2); [k.ball((.13, .2, .2), '#ff8a3c', s * .88, -.6, 0, rough=.3) for s in (-1, 1)]; k.cyl(.02, .3, '#ccc', x=.55, y=.05, seg=6); k.ball(.055, '#ff4f6d', .55, .38, 0, em=.8, emn=3)
@prop
def a23(k): k.ball((.42, .30, .38), '#221d33', 0, -.05, 0, mat='fabric'); [k.ball((.62, .26, .05), '#221d33', 0, .10, s * .22, mat='fabric') for s in (-1, 1)]; k.tube([(-.62, .12, .27), (-.3, .32, .27), (0, .38, .27), (.3, .32, .27), (.62, .12, .27)], .025, G, seg=7); k.ball((.10, .09, .02), '#fff', 0, .16, .275); [k.ball((.025, .03, .01), '#221d33', s * .04, .17, .295, seg=6) for s in (-1, 1)]; [k.tube([(-.13, .03 if s > 0 else .12, .28), (.13, .12 if s > 0 else .03, .28)], .02, '#fff', sub=1, seg=6) for s in (-1, 1)]
@prop
def a24(k): k.box(.98, .40, .14, '#ffd23c', .15, 0, -.2, .18, seg=4, rough=.3); k.box(.84, .29, .05, '#7fd8f5', .12, 0, -.145, .245, seg=4, rough=.02); k.tube([(-.5, 0, .15), (-.72, 0, -.1)], .05, '#2b2740', sub=1); k.tube([(.5, 0, .15), (.72, 0, -.1)], .05, '#2b2740', sub=1); k.tube([(.62, -.35, .2), (.78, -.2, .05), (.78, .7, .0)], .05, '#ff5a4a', seg=9)
@prop
def a25(k): k.lathe([(.36, 0), (.37, .28)], '#ffffff', y=-.08, seg=30, mat='fabric'); [k.ball((.24, .2, .24), '#ffffff', x, .30, z, mat='cloud') for x, _, z in ring(6, .24)]; k.ball((.3, .22, .3), '#ffffff', 0, .38, 0, mat='cloud')
@prop
def a26(k): k.torus(.36, .045, '#ffe88a', y=.38, em=1.2, emn=3.6, rough=.1)
@prop
def a27(k): k.lathe([(.12, 0), (.075, .3), (.001, .62)], '#ffe6f5', z=.30, y=-.10, seg=16, rough=.12); [k.torus(.115 - i * .021, .018, '#ff9bd6', y=-.04 + i * .11, z=.30) for i in range(5)]; [k.ball((.09, .06, .09), c, s * .16, -.02, .26, mat='carpet') for s, c in ((-1, '#8fe3ff'), (1, '#c7a6ff'))]
@prop
def a28(k): [k.lathe([(.03, 0), (.14, .24)], '#e8223f', y=0) if 0 else k.ball((.17, .11, .06), '#e8223f', s * .16, -.08, .46, mat='fabric') for s in (-1, 1)]; k.ball((.06, .07, .06), '#a3142c', 0, -.08, .49); k.torus(.40, .025, '#a3142c', y=0)
@prop
def a29(k):
    n, m = 13, 9; v, nn = [], []
    for j in range(m):
        t = j / (m - 1)
        for i in range(n): a = (i / (n - 1) - .5) * 2; w = .42 + .45 * t; v.append((a * w, .05 - 1.05 * t, -.36 - .30 * t + .05 * sin(a * 8) * t + .18 * abs(a) ** 2 * (1 - t))); nn.append((.25 * cos(a * 8) * t, .25, -1))
    f = [q for j in range(m - 1) for i in range(n - 1) for q in ((j * n + i, j * n + i + 1, j * n + n + i), (j * n + i + 1, j * n + n + i + 1, j * n + n + i))]; nn = np.array(nn, float); nn /= np.linalg.norm(nn, axis=1, keepdims=True); k.add(v, nn, f, '#e2203a', mat='fabric', rough=.6); k.add(np.array(v) + [0, 0, .015], -nn, f, '#ffd23c', mat='fabric', rough=.6); k.torus(.40, .04, '#e2203a'); k.ball((.09, .09, .04), G, 0, -.05, .43, mat='metal', rough=.1)
@prop
def a30(k): [k.ball(.055, G, sin(a) * .42, -.05 - .16 * max(0, cos(a)), cos(a) * .44 + .02, rough=.08, mat='metal', seg=9) for a in np.arange(0, 6.28, .26)]; k.ball((.12, .12, .04), G, 0, -.38, .55, rough=.08, mat='metal'); k.ball((.05, .05, .03), '#4fe0ff', 0, -.38, .585, rough=.02)
@prop
def a31(k): k.box(.72, .85, .4, '#ff8a3c', .16, 0, -.85, -.72, seg=4, mat='fabric'); k.box(.5, .36, .14, '#ffd36e', .08, 0, -.78, -.94, seg=3, mat='fabric'); [k.tube([(s * .26, 0, -.5), (s * .32, .06, -.1), (s * .34, -.25, .36), (s * .32, -.75, .2), (s * .3, -.8, -.5)], .05, '#c4602a', seg=7) for s in (-1, 1)]; k.box(.2, .06, .02, '#fff', .02, 0, -.6, -1.015)
# ---------------- Spielsachen und Hilfsmittel ----------------
@prop
def stern(k):
    a = np.arange(11) * pi / 5 + pi / 2; r = np.where(np.arange(11) % 2 == 0, .26, .14); o = np.stack([cos(a) * r, sin(a) * r], 1)
    for s in (1, -1): v = [(0, 0, .11 * s)] + [(x, y, 0) for x, y in o]; [k.add([v[0], v[i], v[i + 1]], [(lambda q: q / np.linalg.norm(q) * (1 if q[2] * s > 0 else -1))(np.cross(np.subtract(v[i], v[0]), np.subtract(v[i + 1], v[0])))] * 3, [(0, 1, 2)], '#ffcf2e', rough=.12, em=.35, emn=.6) for i in range(1, 11)]
@prop
def bombe(k): k.ball(.24, '#2a2740', rough=.12); k.cyl(.08, .08, '#5b5678', y=.2, seg=14); k.tube([(0, .26, 0), (.06, .36, 0), (.15, .38, 0)], .016, '#e6cfa3', seg=6); k.ball(.045, '#ff9a2e', .16, .38, 0, em=2, emn=4); [k.ball((.04, .055, .02), '#fff', s * .08, .04, .225) or k.ball((.02, .03, .015), '#111', s * .08, .035, .245, seg=6) for s in (-1, 1)]
@prop
def herz(k): [k.ball((.15, .15, .09), '#ff3f66', s * .10, .07, 0, rough=.12, em=.15, emn=.4) for s in (-1, 1)]; k.lathe([(.001, -.24), (.09, -.12), (.21, .04), (.2, .08)], '#ff3f66', rough=.12, em=.15, emn=.4) if 0 else [k.ball((.09 * (1 - i / 9) + .012 + .11 * (1 - i / 9), .05, .08 * (1 - i / 9) + .01), '#ff3f66', 0, .02 - i * .028, 0, rough=.12, em=.15, emn=.4) for i in range(9)]
@prop
def haufen(k): [k.torus(r, t, '#7a4a26', y=y, rough=.25) or k.ball((r, t, r), '#7a4a26', 0, y, 0, rough=.25) for r, t, y in ((.20, .11, .10), (.13, .09, .25), (.06, .07, .37))]; k.lathe([(.07, 0), (.03, .08), (.001, .13)], '#7a4a26', y=.40, rough=.25); [k.ball((.05, .065, .03), '#fff', s * .085, .24, .17) or k.ball((.024, .032, .02), '#111', s * .08, .24, .197, seg=8) for s in (-1, 1)]; k.tube([(-.07, .13, .29), (0, .09, .31), (.07, .13, .29)], .014, '#3a2010', seg=6)
@prop
def ball(k):
    k.ball(.3, '#ffffff', rough=.35)
    for i in range(12): t = np.arccos(1 - 2 * (i + .5) / 12); a = i * 2.4; n = np.array([sin(t) * cos(a), cos(t), sin(t) * sin(a)]); k.ball((.085, .085, .085), ['#ff4f6d', '#36c7ff', '#ffe14a'][i % 3], *(n * .235))
@prop
def fussball(k):
    k.ball(.3, '#ffffff', rough=.35, seg=28)
    for i in range(12): t = np.arccos(1 - 2 * (i + .5) / 12); a = i * 2.4; n = np.array([sin(t) * cos(a), cos(t), sin(t) * sin(a)]); k.ball((.09, .09, .09), '#22203a', *(n * .225))
@prop
def becher(k): k.lathe([(.36, 0), (.38, .04), (.27, .62), (.22, .67), (.001, .68)], '#ff5f6d', rough=.2, seg=30); k.lathe([(.352, .13), (.318, .30)], '#ffe14a', rough=.2, seg=30); k.lathe([(.34, .01), (.24, .6)][::-1], '#b83a48', seg=30)
@prop
def seife(k): k.box(.5, .2, .34, '#ff9bc9', .09, y=-.1, seg=4, rough=.15); k.box(.3, .02, .16, '#ffc6e0', .008, y=.095); [k.ball(r, '#ffffff', x, .13, z, rough=.05) for r, x, z in ((.07, .15, .05), (.05, -.14, .08), (.09, -.05, -.05))]
@prop
def schwamm(k): k.box(.5, .24, .34, '#ffd84a', .06, y=-.12, mat='carpet'); k.box(.5, .07, .34, '#4fc37a', .02, y=.12, mat='carpet')
@prop
def pille(k): k.tube([(-.13, 0, 0), (0, 0, 0)], .11, '#ff4f6d', sub=1, seg=16, rough=.08); k.tube([(0, 0, 0), (.13, 0, 0)], .108, '#ffffff', sub=1, seg=16, rough=.08)
@prop
def telefon(k): k.box(.32, .62, .06, '#2b2740', .055, y=-.31, rough=.1); k.box(.28, .54, .01, '#7fe3ff', .03, y=-.27, z=.031, em=1, emn=2)
@prop
def geschenk(k): k.box(.55, .46, .55, '#8c5cff', .04, y=-.23); k.box(.60, .13, .60, '#a67dff', .035, y=.17); k.box(.12, .62, .61, '#ffe14a', .01, y=-.235 + .0); k.box(.61, .62, .12, '#ffe14a', .01, y=-.235); [k.torus(.11, .035, '#ffe14a', s * .11, .37, 0, 'z') for s in (-1, 1)]; k.ball(.05, '#ffe14a', 0, .32, 0)
@prop
def saat(k): k.ball((.12, .05, .12), '#6b4530', mat='carpet'); k.tube([(0, .03, 0), (0, .14, 0)], .018, '#6fce5a', sub=1, seg=6); [k.ball((.07, .015, .04), '#6fce5a', s * .06, .15, 0, seg=8) for s in (-1, 1)]
@prop
def trieb(k): k.tube([(0, 0, 0), (.02, .3, 0), (0, .5, 0)], .025, '#4fae4a', seg=7); [k.ball((.15, .025, .08), '#5fc552', cos(a) * .14, .2 + .1 * i, sin(a) * .14, seg=10, mat='leaf') for i, a in enumerate((0, 2.4, 4.6))]
@prop
def busch(k): [k.ball(r, '#4fae4a', x, y, z, mat='leaf') for x, y, z, r in ((0, .3, 0, .3), (.2, .22, .08, .2), (-.2, .24, 0, .22), (.02, .48, .02, .2))]
@prop
def sieb(k): pass
@prop
def kegel(k): k.box(.7, .08, .7, '#ff7a2e', .03); k.lathe([(.28, .06), (.05, .85), (.001, .87)], '#ff7a2e', rough=.4); k.lathe([(.225, .27), (.158, .48)], '#fff', rough=.4); k.lathe([(.125, .59), (.088, .71)], '#fff', rough=.4)
@prop
def huerde(k): k.box(1.7, .5, .22, '#ff4f6d', .06, y=.35, rough=.35); [k.box(.24, .505, .225, '#fff', .02, x, .35) for x in (-.5, 0, .5)]; [k.box(.14, .85, .3, '#5b3f8f', .04, x) for x in (-.7, .7)]
@prop
def bogen(k): k.box(1.8, .55, .4, '#5a7bff', .1, y=1.25, rough=.3); [k.box(.18, 1.8, .4, '#3f55c9', .05, x) for x in (-.85, .85)]; [k.ball(.09, '#ffe14a', x, 1.52, .22, em=1, emn=2) for x in (-.5, 0, .5)]
@prop
def kiste(k): k.box(1.5, 1.5, 1.5, '#c98a4f', .06, mat='wood'); [k.box(1.54, .18, 1.54, '#9a6233', .03, y=y, mat='wood') for y in (.0, 1.32)]
@prop
def wolke(k): [k.ball((r, r * .55, r * .8), '#ffffff', x, y, z, mat='cloud', rough=1) for x, y, z, r in ((0, 0, 0, .5), (.45, -.03, .05, .36), (-.45, -.03, 0, .38), (.15, .13, 0, .34))]
@prop
def feder(k): k.tube([(-.22, -.2, 0), (.22, -.2, 0)], .03, '#ff4f6d', sub=1); k.tube([(cos(t) * .13, -.18 + t * .012, sin(t) * .13) for t in np.linspace(0, 25, 60)], .022, '#dfe2ea', sub=1, seg=6, mat='metal'); k.cyl(.2, .05, '#ff4f6d', y=.13, seg=18)
@prop
def plappi(k):   # kleine Besucher aus dem Chat
    k.ball((.26, .25, .24), '#ffffff', 0, .27, 0, rough=.7, mat='carpet'); [k.ball((.08, .05, .11), '#ffb84a', s * .11, .04, .05) for s in (-1, 1)]; [k.ball((.05, .11, .07), '#ffffff', s * .26, .25, .02, mat='carpet') for s in (-1, 1)]; [k.tube([(s * .05, .5, 0), (s * .10, .64, 0)], .014, '#5b4a6e', sub=1, seg=5) or k.ball(.04, '#ffffff', s * .10, .66, 0, em=.5, emn=1.5) for s in (-1, 1)]
@prop
def magnet(k): k.torus(.2, .075, '#ff3f4f', y=.05, face='z', arc=.5, rough=.2); [k.box(.15, .2, .15, '#ff3f4f', .03, s * .2, -.12) or k.box(.155, .1, .155, '#e8ecf5', .02, s * .2, -.2) for s in (-1, 1)]
@prop
def flasche(k): k.ball(.2, '#ffffff', 0, -.05, 0, rough=.05); k.cyl(.06, .22, '#ffffff', y=.1, seg=12, rough=.05); k.cyl(.075, .08, '#a9774a', y=.3, seg=12)
P.pop('sieb', None)
if __name__ == '__main__':
    all_, rng, off, idx = [], {}, 0, 0
    for n, f in P.items():
        k = Kit(); f(k); m = k.merge(); assert len(m['v']) < 65536; rng[n] = [idx, m['f'].size, *[round(float(x), 3) for x in m['v'].min(0)], *[round(float(x), 3) for x in m['v'].max(0)], off]; off += len(m['v']); idx += m['f'].size; all_.append(m)
    M = {q: np.concatenate([m[q] for m in all_]) for q in all_[0]}; print(len(P), 'Dinge', len(M['v']), 'Ecken', idx // 3, 'Dreiecke', write(sys.argv[1], M, dict(ranges=rng, local=1), local=True) // 1024, 'KB')
