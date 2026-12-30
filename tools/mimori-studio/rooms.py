"""Die zwölf Räume. Boden y=0, Rückwand z=-2.7, das Mimori steht bei (0,0,0) und ist rund 2 Einheiten groß. Hochkant sieht man etwa x -2..2."""
import numpy as np
from kit import Kit
W, H, ZB, ZF = 6.2, 6.4, -2.7, 4.6
R = np.random.default_rng(5)
def shell(k, wall, floor, wmat='plaster', fmat='planks', low=None, trim='#fff6ea', win=None, uvw=1, uvf=1, ceil='#fdf6f0', lowmat='wood', lowh=1.5, side=None):
    k.quad(2 * W, ZF - ZB, floor, 0, 0, (ZF + ZB) / 2, 'y', nx=12, ny=7, mat=fmat, rough=.45, uv=uvf); y0 = 0
    if low: 
        k.box(2 * W, lowh, .06, low, .01, 0, 0, ZB + .03, mat=lowmat, rough=.6); k.box(2 * W, .12, .14, trim, .03, 0, lowh - .03, ZB + .06, rough=.5)
        for i in range(-7, 8): k.box(.05, lowh - .3, .03, trim, .01, i * .85, .16, ZB + .07, rough=.5)
    if win:
        x, y, w, h = win[:4]; k.meta.setdefault('windows', []).append([x, y, w, h, ZB])
        for a, b, c, d in ((-W, x - w / 2, 0, H), (x + w / 2, W, 0, H), (x - w / 2, x + w / 2, 0, y - h / 2), (x - w / 2, x + w / 2, y + h / 2, H)): k.quad(b - a, d - c, wall, (a + b) / 2, (c + d) / 2, ZB, 'z', nx=4, ny=4, mat=wmat, rough=.85, uv=uvw)
        t = .16; k.box(w + .5, t, .5, trim, .05, x, y - h / 2 - t, ZB + .12, rough=.4)
        for q, u, a, b in ((x - w / 2, y - h / 2, t, h), (x + w / 2, y - h / 2, t, h), (x, y - h / 2, .07, h)): k.box(a, b, .22, trim, .03, q, u, ZB, rough=.4)
        k.box(w + t, t, .22, trim, .03, x, y + h / 2 - t / 2, ZB, rough=.4); k.box(w, .07, .16, trim, .02, x, y + .1, ZB, rough=.4)
    else: k.quad(2 * W, H, wall, 0, H / 2, ZB, 'z', nx=12, ny=6, mat=wmat, rough=.85, uv=uvw)
    k.quad(ZF - ZB, H, side or wall, -W, H / 2, (ZF + ZB) / 2, 'x', nx=6, ny=6, mat=wmat, rough=.85, uv=uvw); k.quad(ZF - ZB, H, side or wall, W, H / 2, (ZF + ZB) / 2, '-x', nx=6, ny=6, mat=wmat, rough=.85, uv=uvw)
    k.box(2 * W, .22, .12, trim, .03, 0, 0, ZB + .05, rough=.5); k.box(.12, .22, ZF - ZB, trim, .03, -W + .05, 0, 1, rough=.5); k.box(.12, .22, ZF - ZB, trim, .03, W - .05, 0, 1, rough=.5)
def curtain(k, x, y, w, h, c, s=1):
    n = 9
    for i in range(n): k.cyl(w / n * .72, h, c, x=x + (i - n / 2 + .5) * w / n, y=y, z=ZB + .32 + .05 * (i % 2), mat='fabric', seg=12, b=.02)
def rod(k, x, y, w, c='#c9974f'): k.tube([(x - w / 2, y, ZB + .34), (x + w / 2, y, ZB + .34)], .045, c, rough=.3, mat='metal'); k.ball(.09, c, x - w / 2, y, ZB + .34); k.ball(.09, c, x + w / 2, y, ZB + .34)
def plant(k, x, z, s=1, pot='#e98a6d', leaf='#3f9d5a', y=0, n=11):
    with k.at(x, y, z, k=s):
        k.lathe([(.001, 0), (.24, 0), (.27, .04), (.34, .5), (.37, .52), (.37, .6), (.32, .6), (.30, .52), (.001, .5)], pot, rough=.5)
        for i in range(n):
            a = i * 2.4; l = .7 + .5 * R.random(); t = .35 + .5 * R.random(); d = np.array([np.cos(a) * t, 1, np.sin(a) * t]); p = [np.array([0, .5, 0]) + d * l * u + np.array([0, -.45 * t * u * u, 0]) for u in (0, .4, .75, 1.05)]
            k.tube([p[0], p[1], p[2]], .018, '#5d8a45', seg=6, sub=3)
            q = p[2]; e = d / np.linalg.norm(d)
            with k.at(*q, ry=-a, rz=.5 * t + .1): k.ball((.27, .045, .15), leaf, .12, 0, 0, seg=14, mat='leaf', rough=.45)
            with k.at(*p[1], ry=-a + 1.2, rz=.4): k.ball((.2, .04, .11), leaf, .12, 0, 0, seg=12, mat='leaf', rough=.45)
def frame(k, x, y, w, h, c, art, z=None):
    z = ZB if z is None else z; k.box(w, h, .10, c, .03, x, y - h / 2, z + .06, mat='wood', rough=.4); k.box(w - .16, h - .16, .02, '#fffaf0', .005, x, y - h / 2 + .08, z + .115); a = art
    if a == 'sun': k.ball((w * .2, w * .2, .015), '#ff9a4a', x, y + h * .06, z + .13); k.box(w - .18, h * .28, .02, '#4fb3a5', .005, x, y - h / 2 + .09, z + .12)
    elif a == 'heart':
        for s in (1, -1): k.ball((w * .15, w * .15, .015), '#ff6b8f', x + s * w * .11, y + .04, z + .13)
        with k.at(x, y - w * .05, z + .13, rz=.785): k.box(w * .24, w * .24, .02, '#ff6b8f', .02, y=-w * .12)
    elif a == 'paw':
        k.ball((w * .18, w * .15, .015), '#7c6bd6', x, y - h * .08, z + .13)
        for i in range(4): k.ball((w * .06, w * .075, .015), '#7c6bd6', x + (i - 1.5) * w * .13, y + h * (.12 + .05 * (i in (1, 2))), z + .13)
    elif a == 'moon': k.box(w - .18, h - .18, .02, '#2c3a7a', .005, x, y - h / 2 + .09, z + .12); k.ball((w * .2, w * .2, .012), '#ffe9a8', x, y, z + .135); k.ball((w * .17, w * .17, .012), '#2c3a7a', x + w * .1, y + w * .05, z + .142)
def books(k, x, y, z, w, h=.5, seed=1):
    r = np.random.default_rng(seed); C = ['#ef6f6c', '#f7b267', '#5fb49c', '#5b8def', '#9b72cf', '#f4e285', '#e8e4da', '#2f4858']; q = x - w / 2
    while q < x + w / 2 - .08: t = r.uniform(.07, .13); u = h * r.uniform(.72, 1); k.box(t - .008, u, .34, C[r.integers(8)], .012, q + t / 2, y, z, seg=1, rough=.6); q += t
def rug(k, x, z, r, cs, y=0):
    for i, c in enumerate(cs): k.cyl(r * (1 - i / len(cs) * .92), .035 + i * .006, c, x=x, y=y, z=z, mat='carpet', rough=.95, seg=48, b=.015)
def floorlamp(k, x, z, c='#ffcf8a', h=3.4, base='#3b3350', p=55):
    k.cyl(.32, .07, base, x=x, z=z, rough=.3); k.cyl(.035, h - .4, base, x=x, z=z, rough=.3, mat='metal'); k.lathe([(.50, 0), (.33, .62)], c, x=x, y=h - .55, z=z, em=.12, emn=1.5, mat='fabric'); k.lathe([(.48, .01), (.31, .61)][::-1], c, x=x, y=h - .55, z=z, em=.2, emn=2.2); k.lamp(x, h - .75, z, c, p)
def pendant(k, x, z, y=4.2, c='#ff8f6b', glow='#ffd08a', s=1, p=45):
    k.tube([(x, y + .5 * s, z), (x, H + .3, z)], .015, '#2b2536', sub=1, seg=6); k.lathe([(.06, .55), (.14, .52), (.42, .12), (.46, 0), (.43, 0), (.12, .48), (.05, .5)], c, x=x, y=y, z=z, rough=.3); k.ball(.13, glow, x, y + .08, z, em=.4, emn=3.2); k.lamp(x, y - .08, z, glow, p)
def sofa(k, x, z, w, c, c2, ry=0):
    with k.at(x, 0, z, ry):
        for s in (-1, 1): k.box(.42, 1.12, 1.25, c, .19, s * (w / 2 - .2), .14, 0, mat='fabric', rough=.95, seg=4)
        k.box(w - .3, .5, 1.2, c, .12, 0, .16, 0, mat='fabric', rough=.95); k.box(w - .3, 1.35, .42, c, .19, 0, .5, -.45, mat='fabric', rough=.95, seg=4); n = 2 if w < 3.4 else 3; q = (w - .84) / n
        for i in range(n): k.pillow(q, .36, 1.05, c, (i - (n - 1) / 2) * q, .58, .10, mat='fabric', rough=.95); 
        for i, cc in enumerate(c2):
            with k.at((i - (len(c2) - 1) / 2) * (w * .62 / max(1, len(c2) - 1)), .98, -.12, rx=-.32, rz=(-1) ** i * .16): k.pillow(.62, .62, .26, cc, y=-.02, mat='carpet', e=.5, rough=.95)
        for a in (-1, 1):
            for b in (-1, 1): k.cyl(.06, .18, '#8a5a3a', x=a * (w / 2 - .3), z=b * .45, seg=12, mat='wood')
def shelf(k, x, y, w, c='#c98f5a', z=ZB + .22): k.box(w, .08, .42, c, .02, x, y, z, mat='wood', rough=.5); [k.box(.05, .2, .3, '#5b4a5e', .015, x + s * (w / 2 - .18), y - .19, z - .05, seg=1) for s in (-1, 1)]
def cabinet(k, x, z, w, h, d, c, knob='#f3c969', doors=2, legs=.2, drawers=0, top=None):
    k.box(w, h - legs, d, c, .06, x, legs, z, mat='wood', rough=.45)
    if top: k.box(w + .1, .09, d + .08, top, .03, x, h - .02, z, mat='terrazzo', rough=.25)
    for i in range(doors):
        q = w / doors; X = x + (i - (doors - 1) / 2) * q; k.box(q - .1, h - legs - .14, .06, c, .04, X, legs + .07, z + d / 2 + .01, mat='wood', rough=.4)
        if drawers:
            for j in range(1, drawers): k.box(q - .12, .025, .03, '#3a2c38', .005, X, legs + .07 + (h - legs - .14) * j / drawers, z + d / 2 + .045, seg=1)
            for j in range(drawers): k.ball(.045, knob, X, legs + .07 + (h - legs - .14) * (j + .5) / drawers, z + d / 2 + .08, rough=.25, seg=12)
        else: k.ball(.05, knob, X + (q / 2 - .2) * (1 if i % 2 == 0 else -1), (h + legs) / 2 + .1, z + d / 2 + .08, rough=.25, seg=12)
    for a in (-1, 1):
        for b in (-1, 1): k.cyl(.05, legs + .02, '#6d4a35', x=x + a * (w / 2 - .15), z=z + b * (d / 2 - .12), seg=10, b=.01)
def string_lights(k, x0, x1, y, z=ZB + .15, sag=.35, n=12, cs=('#ffd37a', '#ff9bb5', '#8fe3ff', '#b6f29b'), p=0):
    P = [(x0 + (x1 - x0) * t, y - sag * 4 * t * (1 - t), z) for t in np.linspace(0, 1, 9)]; k.tube(P, .012, '#443a55', seg=5, sub=3)
    for i in range(n): t = (i + .5) / n; k.ball((.06, .085, .06), cs[i % len(cs)], x0 + (x1 - x0) * t, y - sag * 4 * t * (1 - t) - .09, z, seg=10, em=.35, emn=3)
def tree(k, x, z, s=1, c=('#4fae55', '#67c25f', '#3b9450')):
    with k.at(x, 0, z, k=s):
        k.tube([(0, -.1, 0), (.06, .9, 0), (-.05, 1.8, .05), (.05, 2.6, 0)], [.30, .20, .17, .1], '#8a5f43', mat='wood', rough=.9); k.tube([(-.02, 1.5, 0), (.5, 2.1, .1), (.75, 2.5, .1)], [.1, .05], '#8a5f43', mat='wood', rough=.9)
        for i, (a, b, d, r) in enumerate([(0, 3.1, 0, 1.0), (.8, 2.8, .1, .72), (-.8, 2.8, 0, .76), (.3, 3.8, -.1, .74), (-.45, 3.6, .2, .66), (.2, 2.7, .6, .6)]): k.ball((r, r * .86, r), c[i % 3], a, b, d, mat='leaf', rough=.9, seg=22)
def flower(k, x, z, c, s=1, y=0):
    with k.at(x, y, z, k=s, ry=x * 7):
        k.tube([(0, 0, 0), (.03, .3, 0), (0, .5, .02)], .016, '#4c9a4c', seg=5, sub=3)
        for i in range(6): a = i * np.pi / 3; k.ball((.09, .035, .06), c, np.cos(a) * .09, .52 + .02, np.sin(a) * .09, seg=8, rough=.6)
        k.ball((.06, .05, .06), '#ffd54a', 0, .55, 0, seg=8)
def balloon(k, x, y, z, c, s=1): k.ball((.32 * s, .39 * s, .32 * s), c, x, y, z, rough=.18); k.lathe([(.001, .06), (.05, 0)], c, x=x, y=y - .43 * s, z=z, seg=8); k.tube([(x, y - .43 * s, z), (x + .08, y - 1.1, z), (x - .04, y - 1.8, z)], .007, '#ddd', seg=4, sub=4)
def books_shelf_unit(k, x, z, w, h, c, n=4, seed=3):
    k.box(w, h, .08, c, .02, x, 0, z - .22, mat='wood'); [k.box(.09, h, .5, c, .02, x + s * (w / 2 - .04), 0, z, mat='wood') for s in (-1, 1)]
    for i in range(n + 1): k.box(w, .08, .5, c, .02, x, i * (h - .08) / n, z, mat='wood')
    for i in range(n):
        if i % 2 == 0: books(k, x - w * .12, .08 + i * (h - .08) / n, z, w * .62, (h / n) * .72, seed + i)
        else: books(k, x + w * .15, .08 + i * (h - .08) / n, z, w * .55, (h / n) * .72, seed + i); k.ball((.13, .16, .13), ['#ff9f7a', '#7ac8ff', '#ffd76b'][i % 3], x - w * .3, .08 + i * (h - .08) / n + .16, z, rough=.3)

def wohnzimmer(k):
    shell(k, '#f2a97e', '#c98a5b', win=(1.25, 3.55, 2.1, 2.3), low='#2f8f8b', trim='#fff3e0', wmat='dots', uvw=.8); k.meta['tint'] = '#ffe2c4'
    rod(k, 1.25, 4.95, 3.5); curtain(k, -.22, 1.75, .62, 3.1, '#ffd36e'); curtain(k, 2.72, 1.75, .62, 3.1, '#ffd36e')
    rug(k, 0, .4, 2.15, ['#fff1dc', '#ff8f79', '#fff1dc', '#36a39b', '#fff1dc'])
    sofa(k, -2.05, -1.75, 3.3, '#5a5fd0', ['#ffcf5c', '#ff8aa8', '#8be0cf'])
    cabinet(k, 2.15, -2.05, 2.0, 1.1, .85, '#a8623b', doors=2, top='#ffe7cc')
    # Das Radio: groß, freundlich, antippbar
    with k.at(2.1, 1.16, -2.0):
        k.box(1.25, .78, .5, '#e4574c', .15, 0, 0, 0, rough=.28, seg=4); k.box(1.08, .60, .05, '#fff0d8', .05, 0, .09, .25, rough=.5)
        for s in (-1, 1): k.cyl(.0001 + .20, .04, '#3a2c3f', b=.01) if 0 else None
        with k.at(-.28, .39, .28, rx=np.pi / 2): k.cyl(.21, .03, '#3a2c3f', rough=.8, mat='fabric'); k.torus(.21, .025, '#d8a545', y=.02, rough=.25)
        k.box(.42, .16, .03, '#ffd873', .02, .26, .44, .275, em=.5, emn=2.2); [k.cyl(.0001 + .06, .05, '#e4574c') if 0 else None for _ in (0,)]
        for i in range(3):
            with k.at(.12 + i * .14, .24, .28, rx=np.pi / 2): k.cyl(.048, .05, '#d8a545', rough=.25, seg=14)
        k.tube([(.45, .76, -.1), (.75, 1.35, -.1)], .014, '#cfd3dc', mat='metal', rough=.2, sub=1); k.ball(.035, '#cfd3dc', .75, 1.36, -.1); k.tube([(-.4, .76, 0), (-.3, .98, 0), (.3, .98, 0), (.4, .76, 0)], .035, '#3a2c3f'); k.spot('radio', 0, .4, .2)
    shelf(k, -2.2, 4.0, 2.3); books(k, -2.55, 4.08, ZB + .24, 1.1, .52, 3); plant(k, -1.42, ZB + .26, .5, '#ffffff', '#57b26b', y=4.08, n=8); k.ball(.17, '#ffd76b', -1.9, 4.25, ZB + .25, rough=.25)
    frame(k, -2.65, 3.1, .82, 1.02, '#f7efe2', 'paw'); frame(k, -1.62, 3.05, .74, .74, '#ffd36e', 'heart')
    plant(k, 3.75, -1.9, 1.35); floorlamp(k, -4.15, -1.7, '#ffd394', 3.7); books_shelf_unit(k, 5.1, -2.35, 1.6, 4.2, '#8a5237'); plant(k, -5.3, -1.6, 1.1, '#5a5fd0'); string_lights(k, -4.6, -.6, 5.6, sag=.3)
    with k.at(-3.9, 0, 1.6): k.pillow(1.2, .55, 1.2, '#ff8aa8', mat='carpet', e=.8)
    k.box(1.3, .1, .8, '#a8623b', .05, 3.9, .62, .8, mat='wood'); [k.cyl(.05, .62, '#6d4a35', x=3.9 + a * .5, z=.8 + b * .28, seg=10) for a in (-1, 1) for b in (-1, 1)]; k.lathe([(.001, 0), (.1, 0), (.3, .16), (.32, .2), (.28, .17), (.001, .05)], '#36a39b', x=3.9, y=.72, z=.8, rough=.25); [k.ball(.09, c, 3.9 + x, .86, .8 + z, rough=.4, seg=12) for c, x, z in (('#ff7043', .1, 0), ('#ffd54a', -.09, .06), ('#8bc34a', 0, -.1))]
def schlafzimmer(k):
    shell(k, '#5a63b8', '#b98a72', wmat='stars', win=(1.55, 3.7, 1.7, 1.9), low='#e9e4ff', trim='#ffffff', uvw=.7, lowmat='plain', lowh=1.2); k.meta['tint'] = '#dfe2ff'
    rod(k, 1.55, 4.95, 2.9); curtain(k, .38, 2.0, .5, 2.9, '#ffb7d0'); curtain(k, 2.72, 2.0, .5, 2.9, '#ffb7d0'); rug(k, .1, .5, 2.0, ['#ffffff', '#cfc4ff', '#ffffff'])
    with k.at(-1.55, 0, -1.55):
        k.box(2.9, 2.0, .28, '#ffb7d0', .3, 0, 0, -1.0, mat='fabric', seg=4, rough=.95); [k.ball(.05, '#fff', (i - 2) * .55, 1.35, -.85, seg=10) for i in range(5)]; k.box(2.8, .42, 2.2, '#fff6f0', .1, 0, .12, .1, mat='wood'); k.pillow(2.75, .55, 2.15, '#ffffff', y=.42, z=.1, e=.25, mat='fabric')
        k.pillow(2.86, .58, 1.55, '#7a6be0', y=.50, z=.46, e=.3, mat='carpet'); k.pillow(2.9, .34, .5, '#ffe28a', y=.76, z=-.18, e=.3, mat='fabric')
        for s, c in ((-1, '#fff'), (1, '#ffe3ee')):
            with k.at(s * .68, .92, -.58, rx=-.4): k.pillow(1.05, .68, .34, c, mat='fabric', e=.4)
        with k.at(0, 1.05, -.42): k.ball(.24, '#d9a066', mat='carpet'); k.ball(.19, '#d9a066', 0, .33, .02, mat='carpet'); [k.ball(.07, '#d9a066', s * .14, .48, 0, seg=10) for s in (-1, 1)]; [k.ball(.022, '#222', s * .07, .37, .19, seg=8) for s in (-1, 1)]; k.ball((.08, .06, .05), '#ffe6c4', 0, .29, .18, seg=10)
    cabinet(k, .42, -2.2, .85, .95, .7, '#ffffff', doors=1, drawers=2, legs=.15)
    k.cyl(.17, .06, '#ffd36e', x=.42, y=.96, z=-2.2); k.ball((.24, .24, .24), '#ffe9b0', .42, 1.24, -2.2, em=.25, emn=3.0); k.lamp(.42, 1.7, -1.9, '#ffcf8a', 30)
    with k.at(-1.55, 4.35, ZB + .1): k.ball((.62, .62, .1), '#ffeaa5', em=.3, emn=2.6); k.lamp(0, 0, .5, '#ffe3a0', 22); [k.ball((.12, .12, .03), '#f5d67d', x, y, .085, seg=12, em=.25, emn=2) for x, y in ((-.2, .15), (.2, -.1), (-.05, -.3))]; [k.ball(.08, '#fff3c4', x, y, 0, seg=8, em=.3, emn=2.6) for x, y in ((1, .5), (-1.05, .35), (1.25, -.25), (-.95, -.5), (.75, .95))]
    cabinet(k, 3.75, -2.0, 1.9, 4.2, 1.1, '#fff', knob='#ff9bbd', doors=2); plant(k, 5.4, -1.9, 1.2, '#7a6be0'); cabinet(k, -4.4, -2.1, 1.6, 1.5, .9, '#ffd9e6', doors=1, drawers=3); string_lights(k, -5.8, 5.8, 5.7, sag=.5, n=22, cs=('#ffe9a8',)); k.pillow(1.3, .6, 1.3, '#ffe28a', 3.9, 0, 1.3, e=.8, mat='carpet'); frame(k, 3.2, 5.2, .01, .01, '#fff', '') if 0 else None
def badezimmer(k):
    shell(k, '#f3fbff', '#7fc7d9', wmat='plaster', fmat='tiles', win=(-1.55, 4.35, 1.3, 1.3), low='#58bfd3', lowmat='tiles', lowh=2.7, trim='#ffffff', uvf=1.1); k.meta['tint'] = '#e2f6ff'
    rug(k, 0, .55, 1.5, ['#ffffff', '#ffb3c7'])
    with k.at(-1.45, 0, -1.55):   # Wanne
        prof = [(.001, .22), (.75, .22), (.95, .45), (1.03, 1.0), (1.12, 1.08), (1.13, 1.16), (1.02, 1.18), (.95, 1.05), (.86, .5), (.7, .36), (.001, .36)]
        with k.at(sx=1.42): k.lathe(prof, '#ffffff', seg=44, rough=.12); k.cyl(.93, .02, '#a6e9f7', y=.92, rough=.05, seg=40)
        for a in (-1, 1):
            for b in (-1, 1): k.ball((.13, .16, .13), '#e9b84f', a * .85, .13, b * .5, rough=.2)
        for i in range(26): a, q = R.uniform(0, 6.3), R.uniform(.2, .8) ** .5; k.ball(R.uniform(.1, .24), '#ffffff', np.cos(a) * q * 1.12, .98, np.sin(a) * q * .78, seg=12, rough=.3)
        with k.at(.55, 1.12, .15, ry=-.6): k.ball((.2, .15, .16), '#ffd23c', rough=.3); k.ball(.12, '#ffd23c', .13, .2, 0, rough=.3); k.ball((.08, .03, .06), '#ff8a2b', .26, .19, 0, seg=10); [k.ball(.02, '#222', .22, .24, s * .06, seg=6) for s in (-1, 1)]
        k.tube([(-1.35, 1.0, -.95), (-1.35, 3.6, -.95), (-1.2, 3.9, -.7), (-.8, 3.9, -.4)], .045, '#e9b84f', mat='metal', rough=.15); k.lathe([(.04, .2), (.32, .03), (.32, 0), (.001, 0)], '#e9b84f', x=-.8, y=3.7, z=-.4, rough=.15, mat='metal'); k.spot('shower', -.8, 3.7, -.4); k.spot('tub', 0, .55, 0)
    with k.at(1.75, 0, -1.75):    # Toilette
        k.box(1.05, .95, .42, '#ffffff', .12, 0, .95, -.5, rough=.12, seg=4); k.box(1.12, .12, .5, '#ffffff', .05, 0, 1.88, -.5, rough=.12); k.cyl(.09, .04, '#e9b84f', y=2.0, z=-.5, rough=.2, seg=16)
        with k.at(0, 0, .05, sx=.86): k.lathe([(.001, 0), (.42, 0), (.44, .06), (.34, .35), (.42, .6), (.62, .82), (.62, .92), (.46, .92), (.36, .6), (.001, .5)], '#ffffff', seg=36, rough=.1); k.torus(.53, .075, '#ff9bb8', y=.95, rough=.25)
        with k.at(0, .98, -.42, rx=-.12, sx=.86): k.cyl(.58, .07, '#ff9bb8', z=0) if 0 else k.ball((.56, .58, .05), '#ff9bb8', 0, .52, 0, rough=.25)
        k.spot('toilet', 0, 0, .05)
    k.tube([(2.62, 1.45, ZB + .1), (2.62, 1.45, ZB + .32), (2.95, 1.45, ZB + .32)], .025, '#e9b84f', sub=1, mat='metal', rough=.2)
    with k.at(2.8, 1.45, ZB + .32, rz=np.pi / 2): k.cyl(.17, .3, '#fff', y=-.15, mat='fabric', seg=20)
    cabinet(k, 4.15, -2.05, 1.7, 1.35, .95, '#ffffff', knob='#e9b84f', top='#ffd9e3'); k.lathe([(.001, .02), (.28, .02), (.46, .26), (.5, .28), (.5, .33), (.42, .3), (.001, .12)], '#fff', x=4.15, y=1.38, z=-2.0, rough=.1); k.tube([(4.15, 1.45, -2.45), (4.15, 2.0, -2.45), (4.15, 2.05, -2.15), (4.15, 1.9, -2.05)], .045, '#e9b84f', mat='metal', rough=.15)
    k.box(1.5, 1.9, .08, '#ff9bb8', .3, 4.15, 2.6, ZB + .06, seg=5); k.box(1.3, 1.7, .03, '#cfeaf5', .24, 4.15, 2.7, ZB + .11, rough=.02, seg=5); [k.ball(.11, '#fff2cf', 4.15 + (i - 1) * .5, 4.75, ZB + .2, em=.4, emn=3.2) for i in range(3)]; k.lamp(4.0, 4.5, -2.1, '#ffe8c0', 40)
    shelf(k, 1.75, 3.55, 1.7, '#ffffff'); [k.lathe([(.001, 0), (.11, 0), (.12, .3), (.05, .36), (.05, .42), (.001, .43)], c, x=1.15 + i * .3, y=3.63, z=ZB + .24, rough=.25, seg=16) for i, c in enumerate(('#ff8fb0', '#ffd66b', '#8c7ae6'))]; [k.box(.55, .13, .32, c, .06, 2.22, 3.63 + i * .13, ZB + .24, mat='carpet') for i, c in enumerate(('#58bfd3', '#ffffff', '#ffb3c7'))]
    k.tube([(.15, 2.95, ZB + .12), (.15, 2.95, ZB + .26), (.95, 2.95, ZB + .26), (.95, 2.95, ZB + .12)], .03, '#e9b84f', sub=1, mat='metal'); k.box(.62, 1.05, .09, '#ffd66b', .04, .55, 1.95, ZB + .27, mat='carpet')
    pendant(k, .4, -.9, 4.9, '#ffffff', '#fff0cf', 1, 40); plant(k, -4.3, -1.9, 1.3, '#ffffff'); cabinet(k, -5.4, -2.0, 1.2, 3.2, .9, '#ffffff', doors=1)
def kueche(k):
    shell(k, '#ffe9a9', '#e9dcc8', wmat='plaster', fmat='terrazzo', win=(.95, 3.75, 1.7, 1.6), low='#ffffff', lowmat='tiles', lowh=2.7, trim='#ffffff'); k.meta['tint'] = '#fff0cf'
    for i, x in enumerate((-.55, .75, 2.05, 3.35)): cabinet(k, x, -2.15, 1.3, 1.42, 1.0, '#4fae9c', knob='#ffd36e', doors=2 if i % 2 else 1, drawers=3 if i == 2 else 0, legs=.12)
    k.box(5.4, .12, 1.12, '#fff7ea', .04, 1.4, 1.42, -2.12, mat='terrazzo', rough=.2)
    with k.at(-2.35, 0, -2.0): k.box(1.6, 3.7, 1.25, '#ff7f6e', .24, rough=.2, seg=5); k.box(1.45, .035, .03, '#c4574b', .01, 0, 2.3, .625, seg=1); k.tube([(-.58, 2.5, .66), (-.58, 2.55, .74), (-.58, 3.15, .74), (-.58, 3.2, .66)], .04, '#f4f4f4', mat='metal', rough=.15); k.tube([(-.58, 1.2, .66), (-.58, 1.25, .74), (-.58, 2.0, .74), (-.58, 2.05, .66)], .04, '#f4f4f4', mat='metal', rough=.15); k.ball((.12, .11, .02), '#ffd54a', .3, 3.0, .635, seg=12); k.box(.36, .46, .02, '#ffffff', .01, .25, 1.55, .635); k.spot('fridge', 0, 2, .6)
    with k.at(-.55, 0, -2.1): k.box(1.24, 1.28, 1.0, '#f8f8fb', .06, y=.12, z=.03, rough=.2); k.box(.95, .6, .04, '#2d2a3a', .08, 0, .28, .53, rough=.05, em=.02, emn=.25); k.tube([(-.42, 1.0, .56), (-.42, 1.0, .64), (.42, 1.0, .64), (.42, 1.0, .56)], .03, '#c9ccd6', mat='metal', sub=1); [k.cyl(.19, .02, '#2d2a3a', x=x, y=1.54, z=z, seg=24) for x in (-.3, .3) for z in (-.22, .22)]
    k.lathe([(.001, 0), (.27, 0), (.3, .05), (.3, .38), (.32, .4), (.28, .38), (.001, .3)], '#5a7bd8', x=-.28, y=1.56, z=-1.9, rough=.2); k.box(1.5, .5, .85, '#f8f8fb', .06, -.55, 3.7, -2.25, rough=.2); k.box(.6, 2.2, .5, '#f8f8fb', .05, -.55, 4.1, -2.4, rough=.2)
    k.lathe([(.001, 0), (.18, 0), (.42, .22), (.45, .28), (.4, .25), (.001, .08)], '#ffffff', x=1.75, y=1.54, z=-1.95, rough=.15); [k.ball(r, c, 1.75 + x, 1.78, -1.95 + z, rough=.35, seg=14) for r, c, x, z in ((.14, '#f0483e', .12, .05), (.14, '#ff9d2e', -.13, .06), (.13, '#8bc53f', 0, -.12), (.12, '#ffd43a', .02, .18))]
    k.tube([(.95, 1.5, -2.45), (.95, 2.1, -2.45), (.95, 2.2, -2.2), (.95, 2.0, -2.05)], .05, '#c9ccd6', mat='metal', rough=.15); shelf(k, 2.85, 3.5, 1.6, '#c98f5a'); [k.cyl(.13, .34, c, x=2.3 + i * .36, y=3.58, z=ZB + .24, rough=.3, seg=18) for i, c in enumerate(('#ff7f6e', '#4fae9c', '#ffd36e', '#8c7ae6'))]
    k.box(.34, .44, .28, '#ff7f6e', .1, 3.2, 1.54, -2.1, rough=.2); pendant(k, -.95, -.9, 4.7, '#ff7f6e'); pendant(k, 1.05, -.9, 4.7, '#4fae9c'); rug(k, 0, .5, 1.55, ['#ff7f6e', '#fff4dd', '#ffd36e'])
    with k.at(4.6, 0, .4): k.cyl(.95, .1, '#c98f5a', y=1.25, mat='wood', seg=40); k.cyl(.1, 1.25, '#f8f8fb'); k.cyl(.5, .08, '#f8f8fb'); k.lathe([(.001, 0), (.1, 0), (.14, .26), (.08, .36), (.1, .4), (.001, .4)], '#5a7bd8', y=1.35, rough=.2); [flower(k, x, z, c, .8, 1.6) for x, z, c in ((.05, 0, '#ff8fb0'), (-.07, .05, '#fff'), (0, -.08, '#ffd36e'))]
    plant(k, -4.1, -1.9, 1.3); books_shelf_unit(k, -5.4, -2.35, 1.4, 3.6, '#c98f5a')
def garten(k):
    k.meta.update(sky=1, tint='#fffbe6'); k.quad(18, 13, '#6cc04a', 0, 0, -.5, 'y', nx=60, ny=44, bump=.035, mat='grass', rough=.95, uv=1.0)
    for i in range(3): k.ball((5 + i, 1.7 + .3 * i, 2.2), ['#5fb549', '#7cc957', '#4f9f45'][i], [-6, 5.5, 0][i], -.55, -7.2 - i * .4, seg=36, mat='grass', rough=.95)
    for i in range(-11, 12): x = i * .56; k.box(.36, 1.25 + .08 * (i % 2), .09, '#ffffff', .05, x, .05, -3.1, mat='wood', seg=2); k.lathe([(.18, 0), (.001, .2)], '#fff', x=x, y=1.3 + .08 * (i % 2), z=-3.1, seg=4) if 0 else None
    k.box(12.8, .12, .06, '#ffffff', .02, 0, .45, -3.17, mat='wood'); k.box(12.8, .12, .06, '#ffffff', .02, 0, .95, -3.17, mat='wood'); tree(k, -2.55, -2.5, 1.12); tree(k, 4.7, -2.7, 1.2, ('#ff9fc0', '#ffb7d1', '#f787ad')); tree(k, -5.6, -3.6, 1.2)
    with k.at(2.2, 0, -2.0):   # Hütte
        k.box(1.75, 1.55, 1.35, '#ff8f6b', .07, mat='wood'); [k.box(1.35, .1, 1.75, '#4a66c9', .03) if 0 else None for _ in (0,)]
        for s in (-1, 1):
            with k.at(s * .52, 1.98, 0, rz=-s * .72): k.box(1.45, .12, 1.7, '#4a66c9', .04, y=-.06, mat='wood')
        with k.at(0, .62, .68, rx=np.pi / 2): k.cyl(.44, .03, '#5a3527', seg=30)
        k.box(.88, .62, .05, '#5a3527', .03, 0, 0, .67); k.torus(.47, .045, '#fff3dd', y=.62, z=.69, face='z', arc=.5); k.box(.74, .24, .06, '#fff3dd', .05, 0, 1.2, .7); k.ball((.05, .07, .02), '#ff6b8f', 0, 1.33, .74, seg=8)
    for i, x in enumerate((-1.9, -1.9, -1.9)):
        with k.at(-2.15, 0, .15 + i * 1.02): k.box(1.15, .2, .8, '#9a6a45', .06, mat='wood'); k.box(1.0, .1, .64, '#5b3a28', .04, y=.14, mat='carpet', rough=1); k.spot('beet%d' % i, 0, .25, 0)
    with k.at(2.75, 0, .9): k.cyl(1.05, .05, '#59c3e8', y=.015, rough=.03, seg=40); [k.ball((R.uniform(.16, .26), .15, .2), '#c9c6d4', np.cos(a) * 1.1, .05, np.sin(a) * 1.1, seg=10, mat='stone') for a in np.arange(0, 6.28, .36)]; [k.cyl(.2, .02, '#4fae55', x=x, y=.07, z=z, seg=18) for x, z in ((.3, .2), (-.35, -.2), (.1, -.5))]; k.ball((.1, .06, .1), '#ff9fc0', .3, .11, .2, seg=10); k.spot('pond', 0, .1, 0)
    for i in range(34): x = R.uniform(-6, 6); z = R.uniform(-2.7, 2.6); abs(x) > 1.35 and abs(x + 2.15) > .75 and (x - 2.75) ** 2 + (z - .9) ** 2 > 1.7 and flower(k, x, z, ['#ff7fa5', '#fff', '#ffd24a', '#9d7bf0', '#ff9a5a'][i % 5], R.uniform(.7, 1.1))
    for i in range(6): k.cyl(.36 + .06 * (i % 3), .06, '#d9d3c7', x=.35 * np.sin(i * 1.4), z=-2.2 + i * .82 if i < 2 else 1.6 + i * .5, mat='stone', seg=16)
    for x in (-3.4, 3.7): k.cyl(.05, 2.1, '#3b3350', x=x, z=-1.3, seg=10); k.ball(.2, '#ffe2a0', x, 2.2, -1.3, em=.25, emn=3.4); k.lamp(x * .93, 2.3, -1.0, '#ffc97a', 60)
    string_lights(k, -3.4, 3.7, 3.4, -2.9, .5, 16); 
def party(k):
    shell(k, '#4a2a8a', '#2c1c4f', wmat='dots', fmat='plain', trim='#ff5fb0', ceil='#1c1236', uvw=.6); k.meta['tint'] = '#e2c2ff'; k.meta['disco'] = [0, 5.0, -1.0]
    for i in range(-4, 5):
        for j in range(-2, 4): c = ['#ff4fa3', '#36e0ff', '#ffe14a', '#8a5bff', '#5dff9b'][(i * 2 + j * 3) % 5]; k.box(.94, .05, .94, c, .03, i, 0, j + .1, rough=.12, em=.10, emn=.55, seg=1)
    with k.at(0, 0, -2.0):   # DJ-Pult
        k.box(2.7, 1.25, .8, '#251a45', .08, rough=.3); [k.box(.36, .82 - .13 * abs(i), .04, ['#ff4fa3', '#36e0ff', '#ffe14a'][abs(i)], .03, i * .44, .2, .42, em=.8, emn=2.6) for i in range(-2, 3)]
        for s in (-1, 1): k.cyl(.36, .07, '#1a1a26', x=s * .78, y=1.26, z=.05, seg=32, rough=.2); k.cyl(.13, .02, '#ff4fa3', x=s * .78, y=1.33, z=.05, seg=20)
        k.box(.5, .1, .55, '#3a3358', .03, 0, 1.26, .05); [k.ball(.035, '#ffe14a', x, 1.38, z, seg=8, em=.6, emn=2) for x in (-.14, 0, .14) for z in (-.08, .15)]
    for s in (-1, 1):
        with k.at(s * 2.15, 0, -2.1, ry=-s * .25):
            k.box(1.1, 2.5, .85, '#1f1735', .07, rough=.5)
            for y, r in ((.62, .4), (1.45, .3), (2.08, .18)):
                with k.at(0, y, .43, rx=np.pi / 2): k.lathe([(r, 0), (r * .92, .04), (r * .4, -.08), (.001, -.06)], '#3b3358', seg=28, rough=.4); k.torus(r, .03, '#36e0ff' if s > 0 else '#ff4fa3', em=.7, emn=2.4); k.ball((r * .28, .05, r * .28), '#141020', 0, -.03, 0, seg=14)
    for i, (x, y, z, c) in enumerate([(-1.75, 3.6, -1.9, '#ff4fa3'), (-1.25, 4.15, -2.1, '#ffe14a'), (-2.3, 4.3, -2.0, '#36e0ff'), (1.7, 3.7, -1.9, '#5dff9b'), (2.25, 4.25, -2.1, '#ff8a3c'), (1.25, 4.35, -2.0, '#a07bff'), (4.2, 3.4, -1.5, '#ff4fa3'), (-4.3, 3.5, -1.5, '#36e0ff')]): balloon(k, x, y, z, c, 1.1)
    pts = [(-1.5, 2.55), (-1.5, 3.5), (0, 3.5)]
    k.torus(.62, .045, '#ff4fa3', 0, 3.25, ZB + .12, 'z', em=1.2, emn=3.5); k.tube([(-.16, 3.0, ZB + .12), (-.16, 3.5, ZB + .12), (.3, 3.25, ZB + .12), (-.16, 3.0, ZB + .12)], .04, '#36e0ff', sub=1, em=1.2, emn=3.5)
    for x, c in ((-3.4, '#ff4fa3'), (3.4, '#36e0ff')): k.box(.12, 5.2, .12, c, .05, x, .5, ZB + .12, em=1, emn=3); k.lamp(x, 2.8, -2.0, c, 60, .4)
    k.lamp(0, 5.2, -.5, '#c38bff', 70, .8); k.lamp(-1.5, 4.6, 1.5, '#ff7fc0', 40, .7); k.lamp(1.8, 4.6, 1.5, '#5fd8ff', 40, .7); sofa(k, 4.7, -.6, 2.6, '#ff4fa3', ['#ffe14a', '#36e0ff'], -1.1); cabinet(k, -4.7, -1.7, 1.8, 1.4, .9, '#36265f', top='#ff5fb0'); string_lights(k, -5.8, 5.8, 5.9, sag=.6, n=26)
def studio(k):
    shell(k, '#364063', '#8a5a3e', wmat='plaster', trim='#20263d'); k.meta['tint'] = '#ffe6cf'; C = ['#ff7a59', '#2b3350', '#46507a']
    for i in range(-5, 6):
        for j in range(4): (i + j) % 2 == 0 and k.box(.92, .92, .12, C[(i + 2 * j) % 3], .05, i * 1.0, 1.75 + j * 1.0, ZB + .07, mat='carpet', rough=1)
    rug(k, 0, .4, 2.0, ['#1f2742', '#ff7a59', '#1f2742', '#ffd36e'])
    with k.at(-1.75, 0, -1.75):    # Schlagzeug
        with k.at(0, .72, .1, rx=np.pi / 2): k.cyl(.68, .75, '#e2403f', y=-.4, seg=36, rough=.2, b=.02); k.cyl(.62, .03, '#fff7ea', y=.34, seg=36); k.torus(.68, .045, '#e9b84f', y=.33, rough=.2); k.ball((.2, .01, .2), '#e2403f', 0, .375, 0, seg=16)
        for x, y, z, r in ((-.42, 1.55, 0, .33), (.42, 1.6, 0, .3), (1.0, .95, .35, .4)): k.cyl(r, .34, '#e2403f', x=x, y=y, z=z, seg=26, rough=.2); k.cyl(r * .95, .02, '#fff7ea', x=x, y=y + .34, z=z, seg=26); k.torus(r, .025, '#e9b84f', x, y + .33, z, rough=.2)
        for x, y in ((-1.0, 2.35), (1.05, 2.5)): k.cyl(.025, y, '#c9ccd6', x=x, z=-.1, seg=8, mat='metal'); k.lathe([(.46, 0), (.1, .06), (.001, .09)], '#f0c04f', x=x, y=y, z=-.1, rough=.18, mat='metal', seg=30); k.lathe([(.001, .08), (.1, .05), (.46, -.01)], '#d9a63c', x=x, y=y, z=-.1, seg=30)
    with k.at(1.75, 0, -2.0):     # Keyboard
        k.box(2.1, .2, .62, '#20263d', .06, 0, 1.3, 0); k.box(1.86, .05, .32, '#ffffff', .01, 0, 1.49, .12); [k.box(.055, .06, .19, '#15151f', .01, -.86 + i * .133, 1.52, .06, seg=1) for i in range(14) if i % 7 not in (2, 6)]; [k.box(.012, .055, .32, '#c4c4d0', .001, -.93 + i * .133, 1.49, .122, seg=1) for i in range(15)]
        [k.tube([(s * .8, 1.3, 0), (-s * .8, .05, .25)], .04, '#c9ccd6', sub=1, mat='metal') for s in (-1, 1)]; [k.ball(.03, '#ff7a59', -.7 + i * .16, 1.51, -.16, seg=8, em=.6, emn=2) for i in range(5)]
    with k.at(.15, 0, -1.65): k.cyl(.3, .06, '#20263d'); k.cyl(.025, 1.8, '#c9ccd6', seg=10, mat='metal'); k.box(.24, .42, .22, '#c9ccd6', .1, 0, 1.8, 0, mat='metal', rough=.25); k.torus(.23, .018, '#20263d', y=2.0, face='z')
    for x, c, rz in ((1.15, '#ffb03a', .12), (2.35, '#3fb6a8', -.1)):
        with k.at(x, 2.55, ZB + .22, rz=rz): k.ball((.36, .33, .08), c, 0, .1, 0, rough=.18, mat='wood'); k.ball((.28, .26, .08), c, 0, .5, 0, rough=.18, mat='wood'); k.ball((.1, .1, .02), '#2a1a1a', 0, .4, .07, seg=14); k.box(.1, 1.2, .07, '#5a3527', .02, 0, .6, .04, mat='wood'); k.box(.17, .3, .06, '#2a1a1a', .03, 0, 1.75, .02)
    for x in (-4.2, 4.3): k.box(1.4, 1.5, .8, '#1a1d2c', .06, x, 0, -2.1); k.box(1.2, .95, .04, '#4a4f66', .02, x, .15, -1.69, mat='fabric'); [k.ball(.045, '#ffd36e', x - .4 + i * .2, 1.28, -1.68, seg=8) for i in range(5)]
    k.box(1.7, .55, .1, '#20263d', .08, 0, 4.6, ZB + .1); [k.box(.09, .36, .04, '#ff5a4a', .02, -.6 + i * .3, 4.7, ZB + .17, em=1, emn=3.2) for i in range(5)]; k.lamp(0, 4.6, -1.9, '#ff7a5a', 30, .5); pendant(k, -1.7, -.8, 4.9, '#ff7a59'); pendant(k, 1.8, -.8, 4.9, '#ff7a59'); plant(k, 5.5, -1.3, 1.2)
def sternwarte(k):
    shell(k, '#27306b', '#3a3f7a', wmat='stars', trim='#f0c04f', win=(0, 4.15, 3.1, 3.0), uvw=.55); k.meta['tint'] = '#cdd6ff'; rug(k, 0, .4, 2.1, ['#f0c04f', '#1d2456', '#f0c04f', '#2f3a86', '#f0c04f'])
    with k.at(-1.75, 0, -1.7):    # Fernrohr
        [k.tube([(0, 1.55, 0), (np.cos(a) * .75, 0, np.sin(a) * .75)], .055, '#8a5a3e', sub=1, mat='wood') for a in (.5, 2.6, 4.7)]; k.ball(.17, '#f0c04f', 0, 1.6, 0, rough=.2)
        with k.at(0, 1.75, 0, ry=.55, rx=.95 - np.pi / 2 + 1.0): k.cyl(.2, 1.1, '#f7f3ea', y=-.7, rough=.25); k.cyl(.27, 1.1, '#f7f3ea', y=.35, rough=.25); [k.torus(r, .035, '#f0c04f', y=y, rough=.2) for y, r in ((-.68, .2), (.38, .27), (1.42, .27))]; k.cyl(.1, .3, '#20263d', y=-.98); k.cyl(.24, .02, '#8fd3ff', y=1.44, rough=.05)
    with k.at(1.85, 0, -1.9): k.cyl(.42, .08, '#8a5a3e', mat='wood'); k.cyl(.07, .8, '#8a5a3e', mat='wood'); k.ball(.58, '#4b8fe0', 0, 1.5, 0, rough=.35, seg=32); [k.ball((r, r * .7, r), '#5fc27a', np.sin(a) * np.cos(b) * .44, 1.5 + np.sin(b) * .44, np.cos(a) * np.cos(b) * .44, seg=14) for a, b, r in ((.3, .4, .2), (-.6, -.2, .22), (1.2, .1, .2), (.5, -.7, .16))]; k.torus(.7, .035, '#f0c04f', y=1.5, face='z', arc=.55, rough=.2)
    for i, (x, y, r, c, ring) in enumerate([(-2.35, 4.9, .3, '#ff9a5a', 0), (-1.2, 5.45, .2, '#7fe0d0', 0), (2.2, 5.0, .36, '#f3c77a', 1), (1.2, 5.55, .17, '#ff7fa5', 0), (-3.7, 4.4, .42, '#8f7bf0', 1)]):
        k.tube([(x, y, -1.5), (x, H, -1.5)], .008, '#aab', sub=1, seg=4); k.ball(r, c, x, y, -1.5, rough=.5, em=.05, emn=.5)
        if ring:
            with k.at(x, y, -1.5, rx=.4, rz=.25): k.torus(r * 1.6, .035, '#ffe2a8', em=.05, emn=.5)
    books_shelf_unit(k, 4.2, -2.35, 1.9, 4.0, '#5a4a9a'); cabinet(k, -4.4, -2.05, 2.0, 1.4, .95, '#5a4a9a', top='#f0c04f'); k.ball(.3, '#ffe9a8', -4.4, 1.8, -2.0, em=.3, emn=3); k.lamp(-4.2, 2.1, -1.7, '#ffd68a', 50); k.lamp(1.8, 2.6, -1.0, '#9fb4ff', 40, .4); floorlamp(k, 3.0, -1.9, '#ffd394', 3.2); k.lamp(0, 5, 1, '#8fa0ff', 40, .4)
def winter(k):
    shell(k, '#b9794a', '#8d5a38', wmat='wood', win=(1.75, 3.55, 1.6, 1.7), trim='#6d4026'); k.meta['tint'] = '#ffd9ae'; k.meta['snow'] = 1
    for j in range(15): k.tube([(-W, .22 + j * .43, ZB + .02), (W, .22 + j * .43, ZB + .02)], .215, '#b67a4c', sub=1, seg=12, mat='wood', rough=.8) if not (6 < j < 11) else [k.tube([(a, .22 + j * .43, ZB + .02), (b, .22 + j * .43, ZB + .02)], .215, '#b67a4c', sub=1, seg=12, mat='wood', rough=.8) for a, b in ((-W, .82), (2.68, W))]
    with k.at(-1.55, 0, -2.2):    # Kamin
        for i in range(40): a = i % 5; b = i // 5; k.box(.62, .42, .5, ['#a7a2ad', '#8f8a97', '#bdb7c0', '#99929c'][(a * 3 + b) % 4], .1, -1.0 + a * .5 + .12 * (b % 2), b * .42, -.05 - (.0 if (a in (0, 4) or b > 3) else .28), mat='stone', rough=.95, seg=2)
        k.box(1.35, 1.45, .3, '#1a1216', .02, 0, .1, .02); k.box(2.9, .2, .95, '#6d4026', .06, 0, 1.75, .1, mat='wood'); [k.tube([(-.42, .3 + .1 * i, .28 + .06 * i), (.42, .32 + .1 * i, .24)], .1, '#6d4026', sub=1, mat='wood') for i in range(2)]
        [k.lathe([(.001, 0), (r, .1), (r * .8, .3 * h), (.001, h)], c, x=x, y=.42, z=.3, seg=12, em=1.6, emn=3.8) for x, r, h, c in ((0, .2, .75, '#ff9a2e'), (-.25, .14, .5, '#ff7a1e'), (.25, .15, .55, '#ffb93e'), (.05, .1, .45, '#ffe07a'))]; k.lamp(0, .8, .75, '#ff8a35', 90, .55); k.spot('fire', 0, .6, .4)
        for i, c in enumerate(('#e2403f', '#3f9d5a', '#e2403f')):
            with k.at(-.8 + i * .8, 1.12, .62): k.box(.24, .56, .1, c, .05, mat='carpet'); k.box(.4, .2, .1, c, .07, .1, -.04, 0, mat='carpet'); k.box(.3, .14, .13, '#fff', .05, 0, .5, 0, mat='carpet')
        k.lathe([(.001, 0), (.12, 0), (.15, .25), (.08, .36), (.001, .37)], '#4a66c9', x=-.95, y=1.95, z=.1, rough=.25); [k.cyl(.05, .3 + .08 * i, '#fff3dd', x=.75 + i * .2, y=1.95, z=.1, seg=10) for i in range(3)]; [k.ball((.03, .06, .03), '#ffcf5c', .75 + i * .2, 2.32 + .08 * i, .1, seg=8, em=1.5, emn=4) for i in range(3)]
    with k.at(2.5, 0, -1.55):     # Tannenbaum
        k.cyl(.12, .5, '#6d4026'); [k.lathe([(r, 0), (r * .96, .06), (.05 + r * .2, .85), (.001, .9)], '#2f8a4f', y=y, mat='leaf', seg=26, rough=.9) for r, y in ((.95, .4), (.78, .95), (.6, 1.5), (.42, 2.0))]
        for i in range(26): y = .5 + (i / 26) * 1.9; r = .95 - (y - .4) * .33; a = i * 2.4; k.ball(.075, ['#e2403f', '#ffd24a', '#5fb8ff', '#ff8fc0'][i % 4], np.cos(a) * r, y, np.sin(a) * r, seg=10, rough=.15, em=.1, emn=1.6)
        k.ball(.15, '#ffe07a', 0, 2.95, 0, seg=10, em=.6, emn=3.5); k.lamp(-.2, 2.0, 1.2, '#ffcf8a', 22); [k.box(w, h, w, c, .03, x, 0, z) for w, h, c, x, z in ((.45, .4, '#e2403f', -.7, .5), (.36, .3, '#4a66c9', .1, .85), (.4, .5, '#ffd24a', .75, .45))]
    rug(k, 0, .45, 1.95, ['#e2403f', '#fff3e6', '#e2403f', '#fff3e6']); sofa(k, -4.4, -.9, 2.2, '#c0473f', ['#fff3e6', '#2f8a4f'], .6); pendant(k, .5, -.6, 5.0, '#6d4026'); string_lights(k, -5.8, 5.8, 5.6, sag=.3, n=24); [k.box(.16, 3.2, .06, c, .06, 4.6 + i * .3, .1, ZB + .4) for i, c in enumerate(('#4a66c9', '#4a66c9'))]; plant(k, 5.6, -1.4, 1.1, '#e2403f', '#2f8a4f')
def wolken(k):
    k.meta.update(sky=2, tint='#fff0fb'); k.quad(18, 13, '#fbf4ff', 0, 0, -.5, 'y', nx=50, ny=36, bump=.05, mat='cloud', rough=1)
    for i in range(46): a = i * 2.39996; r = 2.7 + 3.6 * ((i % 13) / 13); x, z = np.cos(a) * r, np.sin(a) * r * .8 - .6; z < 2.4 and abs(x) > (1.5 if z > -1.6 else 0) and k.ball((R.uniform(.5, 1.1), R.uniform(.35, .75), R.uniform(.5, .9)), ['#ffffff', '#fdf0ff', '#eef4ff'][i % 3], x, .05, z, seg=20, mat='cloud', rough=1)
    for i, c in enumerate(('#ff6f7d', '#ffa95a', '#ffe15f', '#7fe08a', '#6fc4ff', '#a98bff')): k.torus(3.0 - i * .17, .087, c, 0, .2, -3.3, 'z', arc=.5, em=.18, emn=.6, seg=10)
    for s in (-1, 1): k.lathe([(.001, 0), (.42, 0), (.42, .14), (.3, .22), (.27, .35), (.25, 2.3), (.3, 2.42), (.42, 2.5), (.42, 2.64), (.001, 2.64)], '#fff7e6', x=s * 1.75, z=-2.1, rough=.4, mat='terrazzo'); k.ball(.24, '#ffe08a', s * 1.75, 2.9, -2.1, em=.3, emn=3); k.lamp(s * 1.6, 3.2, -1.7, '#ffd99a', 40)
    for x, y, z, s in ((-3.6, 2.9, -4.2, .8), (3.8, 3.6, -4.6, 1), (-1.1, 5.2, -5, .6)):
        with k.at(x, y, z, k=s): k.ball((1.1, .28, .8), '#8fd87a', 0, .02, 0, mat='grass'); k.lathe([(.001, -1.1), (.5, -.6), (1.02, 0)], '#b99ad6', mat='stone', seg=16); tree(k, .2, 0, .42, ('#ffb0d0', '#ffc6dd', '#ff9cc2')); k.box(.4, .4, .4, '#fff3dd', .04, -.45, .2, .1); k.lathe([(.36, 0), (.001, .36)], '#ff7f6e', x=-.45, y=.6, z=.1, seg=4)
    for i in range(12): k.ball(.09, '#fff1a8', R.uniform(-4, 4), R.uniform(2.5, 5.5), R.uniform(-4, -2.6), seg=8, em=.5, emn=3.4)
    with k.at(2.75, 0, -.6): [k.tube([(s * .75, 0, 0), (s * .7, 2.5, 0)], .06, '#ffd36e', sub=1, rough=.25) for s in (-1, 1)]; k.tube([(-.75, 2.5, 0), (0, 2.75, 0), (.75, 2.5, 0)], .06, '#ffd36e', rough=.25); [k.tube([(s * .45, 2.6, 0), (s * .45, .8, 0)], .02, '#fff', sub=1, seg=6) for s in (-1, 1)]; k.pillow(1.05, .2, .5, '#ff9cc2', y=.7, e=.4, mat='fabric')
    k.lamp(0, 4, 1.5, '#b9a8ff', 60, .1)
def labor(k):
    shell(k, '#5c5478', '#4a4562', wmat='stone', fmat='stone', trim='#3a3352', win=(1.7, 4.1, 1.2, 1.9), uvw=.6, uvf=.6); k.meta['tint'] = '#d6ffd9'; rug(k, 0, .45, 1.95, ['#6b3fd0', '#f0c04f', '#472a92', '#f0c04f', '#6b3fd0'])
    with k.at(-1.75, 0, -1.55):   # Kessel
        k.lathe([(.001, .28), (.4, .3), (.78, .6), (.86, 1.0), (.72, 1.38), (.82, 1.5), (.84, 1.6), (.72, 1.6), (.64, 1.42), (.001, 1.3)], '#2c2a38', rough=.35, seg=36); k.cyl(.68, .04, '#6dff7a', y=1.4, em=.9, emn=2.6, seg=30); [k.ball(r, '#a4ffab', x, 1.45, z, em=.8, emn=2.4, seg=12) for r, x, z in ((.13, .2, .1), (.09, -.25, .2), (.16, -.1, -.2), (.07, .4, -.1))]
        [k.tube([(np.cos(a) * .4, .4, np.sin(a) * .4), (np.cos(a) * .6, 0, np.sin(a) * .6)], .07, '#2c2a38', sub=1) for a in (.6, 2.7, 4.7)]; [k.tube([(-.4, .1, .1 * i), (.4, .12, -.12 * i)], .08, '#7a4a30', sub=1, mat='wood') for i in (-1, 1)]; k.lamp(0, 2.0, .2, '#6dff7a', 55, .7); k.tube([(.3, 1.45, 0), (.85, 2.55, .1)], .04, '#a9774a', sub=1, mat='wood'); k.spot('kessel', 0, 1.6, 0)
    cabinet(k, 1.8, -2.05, 2.3, 1.35, 1.0, '#7a4a30', top='#cfc8e6'); k.spot('tisch', 1.8, 1.5, -1.9)
    for i, (c, kind) in enumerate((('#ff4f7d', 0), ('#4fc3ff', 1), ('#ffd23c', 0), ('#b06bff', 1), ('#5dff9b', 0))):
        with k.at(.95 + i * .42, 1.44, -1.95):
            if kind: k.lathe([(.001, 0), (.2, 0), (.21, .05), (.07, .3), (.06, .48), (.08, .5)], c, rough=.08, em=.35, emn=1.6, seg=20)
            else: k.ball(.17, c, 0, .17, 0, rough=.08, em=.35, emn=1.6); k.cyl(.055, .22, '#e6f2ff', y=.3, seg=12, rough=.08); k.cyl(.065, .08, '#a9774a', y=.5, seg=10)
    k.lamp(1.8, 2.3, -1.4, '#c98bff', 40, .5)
    for y in (3.35, 4.4): shelf(k, -1.7, y, 2.6, '#7a4a30'); [k.lathe([(.001, 0), (.12, 0), (.13, .2 + .05 * (i % 3)), (.05, .34), (.05, .44), (.001, .45)], ['#ff4f7d', '#4fc3ff', '#5dff9b', '#ffd23c', '#b06bff', '#ff8a3c'][(i + int(y)) % 6], x=-2.75 + i * .3, y=y + .08, z=ZB + .25, seg=14, rough=.1, em=.2, emn=1.1) for i in range(5)]; books(k, -.85, y + .08, ZB + .25, .8, .5, int(y * 3))
    books_shelf_unit(k, 4.5, -2.35, 1.8, 4.6, '#5b3826'); [k.ball(.1, '#ffd36e', x, 5.0, ZB + .3, em=.8, emn=3.5) for x in (-3.6, .35)]; k.lamp(.35, 4.7, -2.0, '#ffb45a', 35, .4)
    with k.at(-4.4, 0, -1.7): k.cyl(.5, .3, '#3a3352'); [k.torus(.32, .06, '#e08a4a', y=.4 + i * .17, mat='metal', rough=.2) for i in range(9)]; k.ball(.4, '#d8d4ea', 0, 2.3, 0, rough=.12, mat='metal'); k.lamp(0, 3, .4, '#7fd4ff', 40, .5)
def spielzimmer(k):
    shell(k, '#3a3f9e', '#5b3f8f', wmat='plaster', fmat='carpet', trim='#ffe14a'); k.meta['tint'] = '#e6dcff'
    HX = [(0, 0), (1, 0), (.5, .87), (1.5, .87), (0, 1.74), (1, 1.74), (2, 0)]
    for i, (a, b) in enumerate(HX):
        with k.at(-2.5 + a * .82, 3.6 + b * .82, ZB + .05, rx=np.pi / 2, ry=0): k.lathe([(.001, .08), (.42, .08), (.45, .03), (.45, 0)], ['#ff4fa3', '#36e0ff', '#ffe14a', '#8a5bff', '#5dff9b', '#ff8a3c'][i % 6], seg=6, em=.7, emn=2.4)
    k.lamp(-1.7, 4.4, -1.8, '#ff7fd0', 45, .5); k.lamp(1.6, 4.6, -1.6, '#6fd8ff', 45, .5)
    for i, (x, c, sc) in enumerate(((-2.1, '#ff4f6d', '#36e0ff'), (-.72, '#2fb7a8', '#ffe14a'))):  # Spielautomaten
        with k.at(x, 0, -2.0): k.box(1.15, 1.35, .95, c, .06, rough=.3); k.box(1.15, 1.3, .55, c, .06, 0, 1.3, -.2, rough=.3); k.box(1.15, .4, .8, '#ffe14a' if i == 0 else '#ff8a3c', .08, 0, 2.5, -.08, em=.5, emn=2.2); k.box(.88, .8, .05, '#161628', .05, 0, 1.55, .09, rough=.06); k.box(.76, .68, .03, sc, .03, 0, 1.61, .115, em=.7, emn=2.0); k.box(.12, .12, .03, '#fff', .01, -.15 + .3 * i, 1.8, .135, em=1, emn=2.5); k.box(.12, .12, .03, '#ff4f6d', .01, .15, 2.02, .135, em=1, emn=2.5)
        with k.at(x, 1.36, -1.72, rx=.18): k.box(1.05, .1, .45, '#20203a', .04); k.cyl(.02, .2, '#ddd', x=-.25, y=.1, seg=8); k.ball(.07, '#ff3b4f', -.25, .32, 0, seg=12, rough=.2); [k.cyl(.055, .04, q, x=.05 + j * .15, y=.1, seg=14, rough=.2) for j, q in enumerate(('#ffe14a', '#36e0ff', '#5dff9b'))]
    with k.at(1.75, 0, -1.85):    # Fernseher mit Konsole
        k.box(2.3, .75, .8, '#fff', .1, rough=.3); k.box(2.0, 1.25, .1, '#15151f', .06, 0, .95, -.1, rough=.1); k.box(1.86, 1.1, .02, '#2b6be0', .02, 0, 1.02, -.04, em=.6, emn=1.8); k.ball((.22, .22, .01), '#ffe14a', .4, 1.75, -.02, em=.8, emn=2, seg=16); k.box(1.86, .3, .02, '#38b45f', .01, 0, 1.02, -.03, em=.5, emn=1.6); k.box(.5, .14, .4, '#e8e8f2', .05, -.55, .76, .1); k.box(.34, .1, .22, '#ff4f6d', .05, .35, .76, .18)
    [k.box(.42, .42, .42, c, .05, x, y, z) for c, x, y, z in (('#ff4f6d', 2.6, 0, -.3), ('#36e0ff', 2.15, 0, -.45), ('#ffe14a', 2.4, .43, -.38), ('#5dff9b', -2.55, 0, -.4), ('#ff8a3c', -2.1, 0, -.65))]
    with k.at(4.6, 0, -.7): [k.torus(1.25, .24, c, y=.2 + i * .42) for i, c in enumerate(('#ff4f6d', '#ffe14a'))]; [k.ball(.17, ['#ff4f6d', '#36e0ff', '#ffe14a', '#5dff9b', '#8a5bff'][i % 5], np.cos(i * 2.4) * 1.05 * (i / 60) ** .5, .72 + .1 * R.random(), np.sin(i * 2.4) * 1.05 * (i / 60) ** .5, seg=12, rough=.25) for i in range(60)]
    rug(k, 0, .45, 1.9, ['#ffe14a', '#ff4fa3', '#36e0ff', '#fff']); books_shelf_unit(k, -4.7, -2.35, 1.8, 3.6, '#ffffff'); k.pillow(1.4, .8, 1.4, '#36e0ff', -4.2, 0, .6, e=.85, mat='carpet'); string_lights(k, -5.8, 5.8, 5.9, sag=.4, n=24)
ROOMS = [wohnzimmer, schlafzimmer, badezimmer, kueche, garten, party, studio, sternwarte, winter, wolken, labor, spielzimmer]
