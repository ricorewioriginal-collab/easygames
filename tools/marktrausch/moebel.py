"""Marktrausch: Möbel, Technik, Fahrzeuge, Häuser und Grün – eigene Modelle. Maße in Spielfeldern (1 Feld ≈ 1,6 m), Mitte unten = Ursprung, Front = +z.
Klassen: matt · satin · metall · glas · licht · loch (Lochblech) · holz · lack (Farbe je Fahrzeug) · fenster (leuchtet nachts) · blatt"""
import sys, math, pathlib, numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from netz import *
OUT = pathlib.Path(__file__).resolve().parents[2] / 'anmacha-markthalle/assets/models'; pi = math.pi; M = {}; G = {}; rng = np.random.default_rng(9)
W_, LG, MG, DG, BK = '#f2f4f6', '#cfd5dc', '#8b94a0', '#3c434e', '#16181d'; HZ = '#d8b384'; RED, GRN, BLU, AMB = '#d8232f', '#1f9d55', '#1c6fd0', '#ffb020'
def welt(fn, g='moebel'): M[fn.__name__] = fn; G[fn.__name__] = g; return fn
def brett(N, w, h, d, x, y, z, c=HZ, r=(0, 0, 0), sc=1.2):   # Holzquader mit Textur-UV (Klasse holz)
    V = []; F = []; U = []; q = Netz().box(w, h, d, b=.004); v = q.v[0]
    for f in q.f:
        p = v[list(f)]; n = np.abs(np.cross(p[1] - p[0], p[2] - p[0])); a = int(n.argmax()); o = [i for i in range(3) if i != a]; L = max(o, key=lambda i: (w, h, d)[i]); S = [i for i in o if i != L][0]; b = len(V)
        for e in p: V.append(e); U.append((e[L] * sc + x * .37 + y, e[S] * sc + z * .31 + y * .77))
        F.append(tuple(range(b, b + len(f))))
    return N.add(V, F, c, 'holz', U, (x, y, z), r)
def loch(N, w, h, x, y, z, s=1, c=W_): return N.quad(*[(x + a * s * w / 2, y + b * h / 2, z) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], c, 'loch', ((0, 0), (w * 2, 0), (w * 2, h * 2), (0, h * 2)))
def gondel(L, tiers=(.14, .46, .78), d=.5, h=1.05, sides=2, rail=RED):
    N = Netz(); N.box(L, .085, d, 0, .05, 0, DG, 'satin', .006); N.box(L + .01, .02, d + .012, 0, .098, 0, LG, 'satin', .004); z0 = 0 if sides == 2 else -d / 2 + .02
    for s in ((1, -1) if sides == 2 else (1,)): loch(N, L - .05, h - .1, 0, .1 + (h - .1) / 2, z0 + s * .013, s)
    N.box(L - .05, h - .1, .02, 0, .1 + (h - .1) / 2, z0, LG, 'satin', .002)
    for x in np.linspace(-L / 2 + .02, L / 2 - .02, max(2, round(L) + 1)): N.box(.034, h, .05, x, h / 2 + .01, z0, MG, 'metall', .005)
    for y in tiers:
        for s in ((1, -1) if sides == 2 else (1,)):
            w = d / 2 - .012 if sides == 2 else d - .03; zc = s * (w / 2 + .01) if sides == 2 else .005; N.box(L - .03, .016, w, 0, y - .018, zc, W_, 'satin', .004); ze = zc + s * w / 2
            N.box(L - .03, .05, .01, 0, y - .025, ze + s * .004, rail, 'satin', .003); N.box(L - .05, .030, .006, 0, y - .025, ze + s * .010, '#fbfbf8', 'satin', .002)
            for x in (-L / 2 + .03, L / 2 - .03): N.extr([(0, -.06), (w * .8, -.012), (w * .8, 0), (0, 0)], .01, MG, 'metall', (x, y - .024, z0 + s * .02), (0, -s * pi / 2, 0))
    for x in (-L / 2 - .003, L / 2 + .003): brett(N, .022, h + .02, d + .01, x, h / 2 + .01, 0, '#e6c79c')
    brett(N, L + .03, .03, d * (.5 if sides == 2 else 1) + .02, 0, h + .03, z0 * .4, '#e6c79c'); return N
@welt
def regal(): return gondel(1.88)
@welt
def mini(): return gondel(.88)
@welt
def regal3(): return gondel(2.88)
@welt
def wand(): return gondel(1.88, (.12, .4, .68, .96), .45, 1.35, 1, BLU)
@welt
def quengel(): N = gondel(.88, (.22, .5, .78), .5, 1.05, 2, '#ff4f9a'); N.cyl(.2, .05, 0, 1.17, 0, '#ff4f9a', 'satin', 28, (pi / 2, 0, 0)); N.cyl(.15, .054, 0, 1.17, 0, '#fff3c4', 'satin', 28, (pi / 2, 0, 0)); N.sph(.07, .07, .035, 0, 1.17, 0, '#ff8a1f', 'satin'); return N
def kuehlregal(L):
    N = Netz(); d = .56; h = 1.05; N.box(L, .1, d, 0, .05, 0, DG, 'satin', .01); N.box(L, .07, d, 0, h + .035, 0, W_, 'satin', .012)
    for s in (1, -1): N.box(L - .06, .045, .012, 0, h + .035, s * (d / 2 + .004), BLU, 'satin', .003); N.box(L - .1, .012, .02, 0, h - .008, s * (d / 2 - .05), '#eaf6ff', 'licht', .002)
    for x in (-L / 2 + .015, L / 2 - .015): N.box(.03, h, d, x, h / 2, 0, W_, 'satin', .008)
    N.box(L - .06, h - .1, .02, 0, h / 2 + .04, 0, '#e9eff4', 'satin', .002)
    for y in (.18, .5, .82):
        for s in (1, -1): N.box(L - .06, .014, d / 2 - .05, 0, y - .018, s * (d / 4 - .01), LG, 'metall', .003); N.box(L - .07, .034, .008, 0, y - .022, s * (d / 2 - .04), '#ffffff', 'satin', .002); N.box(L - .1, .006, .012, 0, y - .034, s * (d / 2 - .06), '#eaf6ff', 'licht', .001)
    n = max(2, round(L / .48))
    for s in (1, -1):
        for i in range(n): w = (L - .06) / n; x = -(L - .06) / 2 + (i + .5) * w; N.box(w - .012, h - .13, .008, x, h / 2 + .045, s * (d / 2 - .002), '#dff1fb', 'glas', .002); N.box(.016, .3, .018, x + (w / 2 - .035) * (1 if i % 2 else -1) * -1, .6, s * (d / 2 + .016), MG, 'metall', .006); [N.box(.01, h - .13, .014, x + e * (w / 2 - .006), h / 2 + .045, s * (d / 2), DG, 'satin', .002) for e in (-1, 1)]
        N.box(L - .2, .05, .006, 0, .05, s * (d / 2 + .001), BK, 'matt', .001)
    return N
@welt
def kuehl(): return kuehlregal(1.88)
@welt
def kuehl3(): return kuehlregal(2.88)
def truhe(L):
    N = Netz(); d = .82; N.box(L, .08, d - .06, 0, .04, 0, BK, 'matt', .01); N.box(L, .36, d, 0, .26, 0, W_, 'satin', .03); N.box(L + .02, .035, d + .02, 0, .2, 0, BLU, 'satin', .012); N.box(L + .012, .05, d + .012, 0, .46, 0, '#dfe5ea', 'satin', .015); N.box(L - .1, .012, d - .12, 0, .475, 0, '#f4fbff', 'satin', .002); 
    for x in (-L / 2 + .02, L / 2 - .02): N.box(.03, .34, d - .02, x, .64, 0, W_, 'satin', .012)
    for s in (1, -1): N.box(L - .05, .3, .01, 0, .63, s * (d / 2 - .02), '#dff3fc', 'glas', .002); N.box(L - .04, .02, .03, 0, .79, s * (d / 2 - .02), LG, 'metall', .006); N.box(L - .08, .008, .014, 0, .775, s * (d / 2 - .045), '#e6f8ff', 'licht', .001)
    n = max(2, round(L / .7))
    for i in range(n): w = (L - .06) / n; x = -(L - .06) / 2 + (i + .5) * w; N.box(w + .01, .01, d - .07, x, .808 + (i % 2) * .013, 0, '#dff3fc', 'glas', .002); N.box(.018, .018, d * .5, x + w * .44, .82 + (i % 2) * .013, 0, DG, 'satin', .005)
    return N
@welt
def frost(): return truhe(1.88)
@welt
def frost3(): return truhe(2.88)
def kiste(N, w, h, d, x, y, z, c=HZ, t=.018, r=0):
    q = Netz(); brett(q, w, t, d, 0, t / 2, 0, c)
    for k in range(2):
        yy = h * (.27 + .5 * k)
        for s in (-1, 1): brett(q, w, h * .4, t, 0, yy, s * (d / 2 - t / 2), c); brett(q, t, h * .4, d - t * 2, s * (w / 2 - t / 2), yy, 0, c)
    for sx in (-1, 1):
        for sz in (-1, 1): brett(q, t * 1.6, h, t * 1.6, sx * (w / 2 - t * 1.6), h / 2, sz * (d / 2 - t * 1.6), c)
    return N.merge(q, (x, y, z), (r, 0, 0))
@welt
def obst():
    N = Netz(); L = 1.88
    for x in (-.88, 0, .88): brett(N, .05, .42, .05, x, .21, .24, '#a87845'); brett(N, .05, .85, .05, x, .42, -.26, '#a87845'); brett(N, .045, .05, .55, x, .2, 0, '#a87845')
    brett(N, L, .03, .6, 0, .16, 0, '#c79a63')
    for i in range(4): kiste(N, .455, .14, .3, -.7 + i * .467, .2, .12); kiste(N, .455, .14, .26, -.7 + i * .467, .44, -.13)
    brett(N, L, .12, .025, 0, .9, -.27, '#3c7a3f'); 
    for x in (-.92, .92): brett(N, .03, .96, .05, x, .48, -.27, '#a87845')
    for i in range(12): N.extr([(-.082, 0), (.082, 0), (.082, .05), (0, .075), (-.082, .05)][::-1], .012, '#2f9e44' if i % 2 else '#f7f7f2', 'matt', (-.9 + i * .1636, 1.0, .02), (pi - .35, 0, 0))
    N.box(L, .02, .34, 0, 1.01, -.13, '#2f9e44', 'matt', .004, (.22, 0, 0)); return N
@welt
def backtheke():
    N = Netz(); L = 1.88; brett(N, L, .4, .6, 0, .2, 0, '#b07a42'); brett(N, L + .03, .03, .64, 0, .415, 0, '#e2bf8d'); N.box(L, .05, .012, 0, .05, .305, BK, 'matt')
    for y in (.3 - .1, .56 - .06): N.box(L - .06, .016, .5, 0, max(y, .44), -.01, W_, 'satin', .003)
    N.extr([(-.3, .43), (.31, .43), (.31, .72), (.2, .93), (-.3, .95)], L - .03, '#e8f6fd', 'glas', r=(0, -pi / 2, 0)); N.box(L - .05, .01, .46, 0, .69, -.03, '#e8f6fd', 'glas', .002)
    for x in (-L / 2 + .01, L / 2 - .01): N.extr([(-.31, .42), (.32, .42), (.32, .73), (.21, .95), (-.31, .97)], .02, DG, 'satin', (x, 0, 0), (0, -pi / 2, 0), .003)
    N.box(L, .03, .5, 0, .965, -.05, '#b07a42', 'satin', .006); N.box(L - .2, .014, .04, 0, .945, .08, '#ffd9a0', 'licht', .002)
    return N
@welt
def ofen():
    N = Netz(); L = 1.88; N.box(L, .1, .62, 0, .05, 0, BK, 'matt'); N.box(L, .1, .66, 0, .14, 0, '#8a5a2c', 'satin')
    N.box(.8, .98, .6, -.52, .66, -.01, LG, 'metall', .015)
    for y in (.45, .86): N.box(.62, .3, .012, -.56, y, .293, '#120a06', 'satin', .01); N.box(.52, .2, .014, -.56, y, .295, '#ff9636', 'licht', .004); N.box(.5, .02, .03, -.56, y + .175, .32, W_, 'metall', .008); [N.box(.54, .006, .01, -.56, y - .06 + k * .07, .303, '#5a2a0c', 'matt', .001) for k in range(3)]
    N.box(.08, .5, .01, -.185, .72, .293, BK, 'satin'); [N.cyl(.02, .02, -.185, .56 + k * .1, .3, AMB if k == 2 else W_, 'satin', 12, (pi / 2, 0, 0)) for k in range(4)]; N.cyl(.06, .3, -.6, 1.28, -.1, LG, 'metall')
    for y in (.3, .58): N.box(1.0, .018, .52, .42, y - .02, 0, LG, 'metall', .003); N.box(1.0, .03, .02, .42, y - .005, .26, '#8a5a2c', 'satin')
    for x in (-.06, .92): brett(N, .03, .9, .6, x, .62, 0, '#c08a50')
    brett(N, 1.02, .03, .62, .43, 1.08, 0, '#c08a50'); N.box(.9, .012, .04, .43, 1.058, .15, '#ffd9a0', 'licht', .002); N.box(1.0, .5, .01, .43, .8, -.29, '#efe2cb', 'matt'); return N
@welt
def palette():
    N = Netz(); L = 1.84
    for a in (-.47, .47):
        for b in (-.47, .47):
            for k in range(3): brett(N, .88, .045, .07, a, .022, b + (k - 1) * .36, '#a8824f'); [brett(N, .09, .06, .07, a + (j - 1) * .39, .075, b + (k - 1) * .36, '#a8824f') for j in range(3)]
            for k in range(5): brett(N, .15, .02, .86, a + (k - 2) * .18, .115, b, '#c9a06a')
    for y in (.22 - .09, .5 - .09, .78 - .09): N.box(L - .06, .02, L * .78, 0, y + .06, 0, '#b98d5b', 'matt', .004); [N.box(L - .05, .07, .014, 0, y + .08, s * L * .39, '#d8232f', 'satin', .003) for s in (-1, 1)]
    for x in (-L / 2 + .04, L / 2 - .04):
        for z in (-.7, .7): brett(N, .05, .85, .05, x, .5, z, '#a8824f')
    return N
@welt
def presse():
    N = Netz(); L = .88; N.box(L, .05, .46, 0, .03, 0, DG, 'satin', .01)
    for x in (-.42, .42): N.extr([(-.2, .04), (.2, .04), (.05, 1.08), (-.05, 1.08)], .025, DG, 'satin', (x, 0, 0), (0, -pi / 2, 0), .004)
    for y, z in ((.3, .1), (.55, .07), (.8, .04)):
        for s in (1, -1): N.box(L - .04, .012, .11, 0, y - .012, s * (z + .05), LG, 'metall', .003); N.box(L - .04, .06, .008, 0, y + .02, s * (z + .105), '#dff1fb', 'glas', .002); N.box(L - .05, .26, .008, 0, y + .12, s * z * .6, '#e9edf2', 'satin', .002, (-s * .12, 0, 0))
    N.box(L, .1, .05, 0, 1.12, 0, '#33508f', 'satin', .01); return N
@welt
def lager():
    N = Netz(); L = 1.9
    for x in (-L / 2 + .03, L / 2 - .03):
        for z in (-.22, .22): N.box(.05, 1.95, .045, x, .975, z, '#1c62c4', 'satin', .004); N.box(.09, .01, .09, x, .006, z, MG, 'metall', .002)
        for k in range(5): N.tube([(x, .2 + k * .35, -.2), (x, .5 + k * .35, .2)], .009, '#1c62c4', 'satin', 5)
    for y in (.25, .8, 1.35, 1.9):
        for z in (-.22, .22): N.box(L - .05, .07, .03, 0, y - .035, z, '#e8590c', 'satin', .004)
        brett(N, L - .08, .02, .44, 0, y + .01, 0, '#d0a873')
    for y in range(3):
        for i in range(4):
            if (i + y) % 3 != 2: a = .34 + .03 * ((i * 7 + y) % 3); N.box(a, .3, .36, -L / 2 + .27 + i * .45, .42 + y * .55, .01 * (i % 2), ['#bd9160', '#c99f6c', '#b08555'][(i + y) % 3], 'matt', .006); N.box(.05, .302, .362, -L / 2 + .27 + i * .45, .42 + y * .55, .01 * (i % 2), '#d9c08f', 'satin', .002)
    return N
@welt
def kasse():
    N = Netz(); N.box(.86, .1, .9, 0, .05, 0, BK, 'matt', .01); N.box(.88, .62, .92, 0, .4, 0, '#e9ecef', 'satin', .02); N.box(.89, .1, .93, 0, .56, 0, RED, 'satin', .01); N.box(.9, .03, .94, 0, .735, 0, LG, 'metall', .006)
    N.box(.6, .03, .62, -.02, .765, .14, '#23262c', 'matt', .012); [N.box(.58, .004, .012, -.02, .782, -.1 + k * .07, '#31353d', 'matt', .001) for k in range(8)]; [N.cyl(.018, .6, -.02, .765, z, MG, 'metall', 12, (0, 0, pi / 2)) for z in (-.18, .46)]
    for x in (-.35, .31): N.box(.03, .05, .9, x, .775, 0, LG, 'metall', .008)
    N.box(.34, .02, .2, -.02, .765, -.3, MG, 'metall', .004); N.box(.2, .006, .12, -.02, .777, -.3, '#0a0d12', 'satin', .002); N.box(.15, .003, .012, -.02, .782, -.3, '#ff2a2a', 'licht', .0005); N.box(.3, .2, .03, -.02, .88, -.42, '#2a2e36', 'satin', .01); N.box(.16, .1, .006, -.02, .88, -.403, '#0a0d12', 'satin', .002)
    N.cyl(.018, .3, .38, .9, -.3, DG, 'metall'); N.box(.3, .2, .025, .33, 1.08, -.3, BK, 'satin', .008, (-.15, .5, 0)); N.box(.27, .17, .004, .324, 1.082, -.287, '#4fd08a', 'licht', .001, (-.15, .5, 0)); N.box(.2, .09, .02, .40, 1.02, -.34, BK, 'satin', .005, (0, pi + .5, 0))
    N.cyl(.012, .16, -.4, .84, -.02, DG, 'metall', 10); N.box(.085, .15, .03, -.4, .94, -.01, '#262a32', 'satin', .01, (-.5, 0, 0)); N.box(.06, .045, .004, -.4, .975, .012, '#8fe0ff', 'licht', .001, (-.5, 0, 0)); [N.box(.014, .008, .004, -.42 + (k % 3) * .02, .945 - (k // 3) * .014, .0 - (k // 3) * .008 + .004, W_, 'satin', .001, (-.5, 0, 0)) for k in range(9)]
    N.box(.3, .07, .26, .24, .67, -.33, '#30353e', 'satin', .008); N.box(.1, .09, .1, .4, .8, -.1, W_, 'satin', .01); N.box(.055, .06, .002, .4, .86, -.07, '#ffffff', 'matt', .0005, (-.3, 0, 0))
    N.cyl(.014, .75, -.4, 1.1, .42, MG, 'metall'); N.box(.16, .2, .07, -.4, 1.5, .42, GRN, 'licht', .012); N.box(.5, .05, .03, -.02, .80, .30, '#ffb020', 'satin', .01); return N
@welt
def sco():
    N = Netz(); N.box(.62, .08, .56, 0, .04, 0, BK, 'matt'); N.box(.6, .7, .5, 0, .43, -.02, '#f4f5f7', 'satin', .03); N.box(.61, .07, .51, 0, .62, -.02, BLU, 'satin', .01); N.box(.74, .03, .52, 0, .795, 0, LG, 'metall', .008); N.box(.24, .008, .2, -.1, .812, .06, '#0a0d12', 'satin', .003); N.box(.16, .003, .012, -.1, .818, .06, '#ff2a2a', 'licht', .0005)
    N.box(.05, .45, .05, 0, 1.0, -.2, DG, 'satin', .01); N.box(.42, .32, .035, 0, 1.16, -.15, BK, 'satin', .012, (-.22, 0, 0)); N.box(.385, .285, .004, 0, 1.164, -.13, '#3aa8ff', 'licht', .001, (-.22, 0, 0)); N.box(.09, .15, .035, .27, .93, .08, '#262a32', 'satin', .01, (-.6, 0, 0)); N.box(.06, .05, .004, .27, .955, .105, '#9ff0b8', 'licht', .001, (-.6, 0, 0))
    N.box(.14, .02, .01, -.2, .5, .24, BK, 'satin'); N.box(.12, .1, .002, -.2, .46, .246, '#ffffff', 'matt', .0005); N.cyl(.01, .62, .0, 1.45, -.2, MG, 'metall'); N.cyl(.04, .08, 0, 1.78, -.2, GRN, 'licht'); return N
@welt
def pc():
    N = Netz(); brett(N, .96, .035, .7, 0, .5, 0, '#dcb584'); [N.box(.035, .48, .035, sx * .44, .24, sz * .31, DG, 'metall', .004) for sx in (-1, 1) for sz in (-1, 1)]; N.box(.28, .4, .5, .29, .29, -.03, W_, 'satin', .01); [N.box(.1, .012, .012, .29, y, .228, MG, 'metall', .004) for y in (.42, .3, .17)]
    N.box(.2, .012, .14, -.08, .524, -.18, LG, 'metall', .005); N.box(.035, .14, .025, -.08, .59, -.2, LG, 'metall', .006); N.box(.56, .33, .024, -.08, .78, -.18, BK, 'satin', .01); N.box(.36, .012, .12, -.1, .526, .08, '#2a2e36', 'satin', .004); [N.box(.33, .004, .018, -.1, .534, .045 + k * .024, '#5a616d', 'satin', .001) for k in range(4)]; N.sph(.022, .012, .033, .13, .53, .08, BK, 'satin', 12, 6)
    N.cyl(.028, .07, .33, .553, .1, RED, 'satin'); N.box(.1, .012, .14, .33, .523, -.12, W_, 'matt', .001, (0, .2, 0))
    N.cyl(.03, .3, -.08, .2, .62, DG, 'metall', 12); [N.box(.03, .025, .24, -.08 + math.sin(a) * .1, .045, .62 + math.cos(a) * .1, DG, 'satin', .008, (0, a, 0)) for a in np.arange(5) * 2 * pi / 5]; N.box(.34, .06, .33, -.08, .36, .62, '#2c64b8', 'matt', .025); N.box(.32, .36, .05, -.08, .62, .79, '#2c64b8', 'matt', .022, (.12, 0, 0)); N.box(.05, .25, .03, -.08, .45, .8, DG, 'satin'); return N
@welt
def container():
    N = Netz(); N.extr([(-.40, .1), (.40, .1), (.44, .72), (-.44, .72)], .7, '#1f6fb8', 'satin', b=.02); [N.box(.03, .5, .72, x, .42, 0, '#195c99', 'satin', .01) for x in (-.25, 0, .25)]; N.box(.94, .05, .78, 0, .745, 0, '#174e84', 'satin', .015); N.box(.92, .07, .76, 0, .80, -.03, '#2580d0', 'satin', .03, (-.06, 0, 0)); N.box(.5, .03, .05, 0, .8, .37, BK, 'satin', .01)
    for sx in (-1, 1):
        for sz in (-1, 1): N.cyl(.055, .035, sx * .33, .055, sz * .26, BK, 'matt', 16, (0, 0, pi / 2)); N.box(.05, .06, .05, sx * .33, .1, sz * .26, MG, 'metall')
    N.box(.34, .28, .004, 0, .42, .353, W_, 'satin', .001); [N.add([(math.sin(a + e) * r, math.cos(a + e) * r, 0) for e, r in ((-.55, .06), (.55, .06), (.55, .1), (-.55, .1))], [(3, 2, 1, 0)], '#1f6fb8', 'satin', at=(0, .42, .357)) for a in np.arange(3) * 2 * pi / 3]; return N
@welt
def radio():
    N = Netz(); brett(N, .6, .5, .42, 0, .3, 0, '#8a5a30'); [N.cyl(.018, .06, sx * .25, .03, sz * .16, '#c9a050', 'metall', 10) for sx in (-1, 1) for sz in (-1, 1)]; [brett(N, .27, .42, .012, x, .3, .215, '#a87140') for x in (-.14, .14)]
    brett(N, .52, .28, .2, 0, .7, 0, '#6b3d1c'); N.box(.47, .23, .01, 0, .7, .102, '#e9dcc0', 'matt', .004)
    for x in (-.15, .15): N.cyl(.075, .02, x, .69, .108, '#2a2420', 'matt', 24, (pi / 2, 0, 0)); N.cyl(.03, .026, x, .69, .11, '#c9a050', 'metall', 16, (pi / 2, 0, 0))
    N.box(.11, .05, .01, 0, .745, .11, '#ffd58a', 'licht', .002); N.cyl(.022, .03, 0, .66, .115, '#c9a050', 'metall', 16, (pi / 2, 0, 0)); N.tube([(.2, .84, -.05), (.28, 1.15, -.1)], .004, LG, 'metall', 6); return N
def blattwerk(N, n, h, sp, y0, cs, w=.07, hang=.5, x=0, z=0, ln=6):
    for i in range(n):
        a = i * 2.4 + rng.uniform(-.2, .2); r = sp * rng.uniform(.6, 1.15); H = h * rng.uniform(.65, 1.1); P = []; 
        for k in range(ln + 1): t = k / ln; P.append((x + math.sin(a) * r * t, y0 + H * (t - hang * t * t), z + math.cos(a) * r * t))
        V = []; C = []; s = np.array([math.cos(a), 0, -math.sin(a)]); c0 = lin(cs[i % len(cs)])
        for k, p in enumerate(P): t = k / ln; ww = w * math.sin(pi * min(1, t * .92 + .08)) ** .8; V += [np.array(p) - s * ww + (0, .012, 0), np.array(p), np.array(p) + s * ww + (0, .012, 0)]; C += [c0 * (.5 + .6 * t), c0 * (.42 + .5 * t), c0 * (.5 + .6 * t)]
        N.add(V, [q for k in range(ln) for q in ((k * 3, k * 3 + 1, k * 3 + 4, k * 3 + 3), (k * 3 + 1, k * 3 + 2, k * 3 + 5, k * 3 + 4))], np.array(C), 'blatt')
    return N
@welt
def deko():
    N = Netz(); N.lathe([(0, 0), (.17, 0), (.2, .02), (.235, .33), (.24, .35), (.215, .35), (.2, .31), (0, .31)], 32, '#e8e4dc', 'satin'); N.cyl(.2, .02, 0, .315, 0, '#3a2818', 'matt', 24); N.tube([(0, .3, 0), (.01, .6, .01), (-.01, .85, 0)], .012, '#5a4326', n=6); blattwerk(N, 13, .55, .36, .32, ['#2f7a35', '#3f9445', '#256b2e'], .05, .45); blattwerk(N, 12, .5, .34, .62, ['#3f9445', '#57ad55', '#2f7a35'], .048, .5); blattwerk(N, 7, .4, .2, .82, ['#6fc165', '#57ad55'], .035, .3); return N
@welt
def automat():
    N = Netz(); N.box(.82, 1.32, .66, 0, .68, 0, '#c81e2c', 'satin', .025); N.box(.84, .05, .68, 0, .03, 0, BK, 'matt'); N.box(.54, .86, .012, -.1, .82, .328, '#0c1016', 'satin', .01); N.box(.5, .82, .006, -.1, .82, .335, '#1b222c', 'satin', .002)
    cs = ['#ff8a1f', '#2f9e44', '#1c6fd0', '#e0322e', '#ffd000', '#8a3fd0', '#35c4d8']
    for r_ in range(5):
        y = .47 + r_ * .158; N.box(.48, .008, .03, -.1, y - .004, .345, LG, 'metall', .001)
        for k in range(6): N.cyl(.028, .105, -.3 + k * .08, y + .053, .356, cs[(k // 2 + r_ * 2) % 7], 'satin', 14, b=.008); N.cyl(.021, .006, -.3 + k * .08, y + .108, .356, LG, 'metall', 12)
    N.box(.52, .012, .012, -.1, 1.245, .345, '#f2fbff', 'licht', .002); N.box(.51, .83, .006, -.1, .82, .392, '#dff1fb', 'glas', .002); N.box(.55, .02, .07, -.1, 1.265, .36, DG, 'satin'); N.box(.55, .02, .07, -.1, .39, .36, DG, 'satin'); [N.box(.018, .88, .07, x, .825, .36, DG, 'satin', .004) for x in (-.37, .17)]
    N.box(.14, .34, .01, .29, .9, .332, '#23272f', 'satin', .006); N.box(.1, .05, .004, .29, 1.03, .339, '#6fe3ff', 'licht', .001); [N.box(.024, .024, .006, .258 + (k % 3) * .032, .965 - (k // 3) * .034, .339, W_, 'satin', .003) for k in range(12)]; N.box(.05, .012, .006, .29, .78, .339, MG, 'metall'); N.box(.42, .13, .02, -.1, .23, .33, '#14171c', 'satin', .01); N.box(.8, .1, .03, 0, 1.30, .335, '#fff4e0', 'licht', .008); return N
@welt
def pack():
    N = Netz(); brett(N, 1.86, .04, .74, 0, .56, 0, '#d9b384'); [N.box(.05, .54, .05, sx * .88, .27, sz * .32, '#2f9e44', 'satin') for sx in (-1, 1) for sz in (-1, 1)]; brett(N, 1.74, .025, .6, 0, .18, 0, '#c9a06a'); [N.box(.04, 1.35, .04, sx * .88, .7, -.33, '#2f9e44', 'satin') for sx in (-1, 1)]; loch(N, 1.72, .55, 0, 1.0, -.325); N.box(1.74, .56, .012, 0, 1.0, -.335, LG, 'satin', .002); N.box(1.82, .16, .05, 0, 1.38, -.33, '#1f9d55', 'satin', .012); N.box(1.7, .012, .05, 0, 1.285, -.28, '#fffbe8', 'licht', .002)
    for x, c in ((-.55, '#c9a06a'), (-.2, '#c9a06a')): N.box(.25, .32, .17, x, .74, .08, c, 'matt', .006); N.tube([(x - .06, .9, .165), (x - .05, .97, .165), (x + .05, .97, .165), (x + .06, .9, .165)], .006, '#8a6334', n=5); N.cyl(.05, .002, x, .76, .167, '#1f9d55', 'satin', 18, (pi / 2, 0, 0))
    N.lathe([(.02, 0), (.05, 0), (.05, .05), (.02, .05)], 20, '#c79a5a', 'satin', (.2, .6, .1)); N.box(.2, .02, .1, .2, .59, .1, RED, 'satin'); N.box(.22, .14, .2, .6, .65, -.12, W_, 'satin', .015); N.box(.12, .004, .08, .6, .722, -.02, '#ffffff', 'matt', .001); N.box(.24, .16, .02, .6, .86, -.2, BK, 'satin', .006, (-.15, 0, 0)); N.box(.21, .13, .004, .6, .862, -.187, '#4fd08a', 'licht', .001, (-.15, 0, 0))
    for i in range(3): N.box(.36, .2, .34, -.58 + i * .5, .3, 0, ['#c29764', '#b98d5b', '#cda472'][i], 'matt', .006); N.box(.05, .202, .342, -.58 + i * .5, .3, 0, '#e0cb9c', 'satin', .001)
    for i in range(6): N.cyl(.02, .03, -.6 + i * .2, 1.1, -.3, MG, 'metall', 8, (pi / 2, 0, 0)); N.box(.07, .12, .012, -.6 + i * .2, 1.03, -.3, [RED, BLU, AMB, GRN, W_, DG][i], 'satin', .004)
    return N
@welt
def eisbar():
    N = Netz(); N.box(.92, .62, .7, 0, .33, 0, '#ffd3e2', 'satin', .03); N.box(.94, .05, .72, 0, .03, 0, BK, 'matt'); [N.box(.06, .5, .004, -.36 + k * .144, .33, .352, '#ffffff', 'satin', .001) for k in range(6)]; N.box(.98, .035, .76, 0, .655, 0, W_, 'satin', .012); N.box(.44, .56, .4, -.16, .95, -.1, LG, 'metall', .02); N.box(.36, .16, .01, -.16, 1.1, .104, '#ff5d9e', 'satin', .006); N.box(.14, .05, .004, -.16, 1.1, .111, '#bff6ff', 'licht', .001)
    for x in (-.28, -.16, -.04): N.cyl(.022, .09, x, .93, .13, MG, 'metall', 12); N.box(.018, .1, .018, x, 1.0, .15, BK, 'satin', .005, (.5, 0, 0))
    N.box(.4, .02, .16, -.16, .69, .16, MG, 'metall', .004); N.lathe([(.006, 0), (.05, .17), (.053, .18), (.045, .18)], 16, '#d99a4e', 'matt', (-.16, .7, .15)); [N.lathe([(.045 - k * .012, 0), (.05 - k * .013, .012), (.04 - k * .012, .026)], 16, '#fff3dc', 'satin', (-.16, .875 + k * .024, .15)) for k in range(4)]
    for k in range(3): N.cyl(.05, .16, .2 + k * .115, .755, .2, '#dff1fb', 'glas', 16); N.cyl(.045, .1, .2 + k * .115, .73, .2, ['#6b3217', '#ff5d8a', '#ffd34d'][k], 'satin', 14)
    for k in range(6): N.lathe([(.005, .17), (.045, 0), (.04, 0)], 12, '#d99a4e', 'matt', (.32, .68 + k * .03, -.14)); 
    N.tube([(-.44, .67, -.33), (-.44, 1.5, -.33)], .014, W_, 'satin', 8); N.tube([(.44, .67, -.33), (.44, 1.5, -.33)], .014, W_, 'satin', 8)
    for i in range(8): N.box(.122, .02, .62, -.43 + i * .1225, 1.5, -.02, '#ff5d9e' if i % 2 else '#ffffff', 'matt', .004, (.16, 0, 0)); N.cyl(.061, .02, -.43 + i * .1225, 1.435, .29, '#ff5d9e' if i % 2 else '#ffffff', 'matt', 16, (pi / 2, 0, 0))
    return N
@welt
def schranke():   # Warensicherung am Eingang
    N = Netz()
    for s in (-1, 1): N.box(.07, .03, .42, s * .5, .015, 0, DG, 'satin', .008); N.tube([(s * .5, .02, -.17), (s * .5, .98, -.17), (s * .5, 1.05, -.1), (s * .5, 1.05, .1), (s * .5, .98, .17), (s * .5, .02, .17)], .02, '#e9edf1', 'satin', 10); N.box(.012, .72, .28, s * .5, .55, 0, '#e4f2fb', 'glas', .004); N.box(.03, .05, .3, s * .5, .2, 0, '#e9edf1', 'satin', .01); N.box(.02, .03, .1, s * .5, 1.05, 0, '#3aa8ff', 'licht', .004)
    return N
@welt
def wagen():
    N = Netz(); c = '#c3cad3'; k = 'metall'; B = lambda y, t: (.17 + .05 * t, -.3 + .04 * (1 - t), .30 + .08 * t); ys = np.linspace(.33, .68, 6)
    for i, y in enumerate(ys): t = i / 5; w, a, b = B(y, t); N.tube([(-w, y, a), (w, y, a), (w, y, b), (-w, y, b)], .0075 if i in (0, 5) else .0035, c, k, 5, True)
    (w0, a0, b0), (w1, a1, b1) = B(0, 0), B(0, 1)
    for i in range(13): u = i / 12; [N.tube([(s * w0, ys[0], a0 + (b0 - a0) * u), (s * w1, ys[-1], a1 + (b1 - a1) * u)], .003, c, k, 4, cap=False) for s in (-1, 1)]; N.tube([(-w0, ys[0], a0 + (b0 - a0) * u), (w0, ys[0], a0 + (b0 - a0) * u)], .003, c, k, 4, cap=False)
    for i in range(8): u = i / 7 * 2 - 1; [N.tube([(u * w0, ys[0], p), (u * w1, ys[-1], q)], .003, c, k, 4, cap=False) for p, q in ((a0, a1), (b0, b1))]
    N.tube([(-w1, .68, a1), (-w1, .74, a1 - .08), (w1, .74, a1 - .08), (w1, .68, a1)], .011, c, k, 8); N.tube([(-.16, .74, a1 - .08), (.16, .74, a1 - .08)], .02, RED, 'satin', 10)
    for s in (-1, 1): N.tube([(s * .17, .33, -.27), (s * .18, .13, -.24), (s * .15, .12, .28), (s * .15, .33, .3)], .011, c, k, 7)
    for s in (-1, 1):
        for z in (-.24, .28): N.cyl(.045, .028, s * .165, .045, z, '#1b1d22', 'matt', 16, (0, 0, pi / 2)); N.cyl(.02, .032, s * .165, .045, z, RED, 'satin', 10, (0, 0, pi / 2)); N.box(.03, .06, .02, s * .165, .1, z, c, k)
    return N
@welt
def korb():
    N = Netz(); N.extr([(-.13, 0), (.13, 0), (.16, .14), (-.16, .14)], .2, '#d8232f', 'satin', b=.012); N.box(.34, .02, .24, 0, .145, 0, '#b51824', 'satin', .008); N.box(.3, .01, .2, 0, .153, 0, '#5a0d14', 'matt', .002); N.tube([(-.15, .15, 0), (-.13, .27, 0), (.13, .27, 0), (.15, .15, 0)], .009, '#2a2e36', 'satin', 7); return N
# ---------- draußen ----------
def rad(N, x, z, r=.2, w=.14):
    N.cyl(r, w, x, r, z, '#121316', 'matt', 26, (pi / 2, 0, 0), b=.025); N.cyl(r * .66, w + .006, x, r, z, '#aeb5be', 'metall', 20, (pi / 2, 0, 0), b=.01); s = 1 if z > 0 else -1
    for a in np.arange(5) * 2 * pi / 5: N.box(r * .13, r * .6, .01, x + math.sin(a) * r * .32, r + math.cos(a) * r * .32, z + s * (w / 2 + .004), '#6d757f', 'metall', .003, (0, 0, -a))
    N.cyl(r * .14, .03, x, r, z + s * w / 2, '#dfe3e8', 'metall', 12, (pi / 2, 0, 0))
def auto(prof, dach, L, B, rs, fenster):
    """Karosserie: Seitenriss als Ringe mit Tumblehome; prof = untere Linie/Schulter, dach = Kabinenlinie (x,y)"""
    N = Netz(); n = len(prof); sec = [(-1, .0, .0), (-1, .55, .0), (-.99, .8, .0), (-.9, .97, 0), (-.5, 1, 0), (.5, 1, 0), (.9, .97, 0), (.99, .8, 0), (1, .55, 0), (1, 0, 0)]; V = []
    for x, y0, y1, w in prof: V += [(x, y0 + (y1 - y0) * b, a * B / 2 * w) for a, b, _ in sec]
    m = len(sec); N.add(V, [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)] + [(i * m, (i + 1) * m, (i + 1) * m + m - 1, i * m + m - 1) for i in range(n - 1)] + [tuple(range(m))[::-1], tuple((n - 1) * m + j for j in range(m))], '#ffffff', 'lack')
    (xa, ya), (xb, yb), (xc, yc), (xd, yd) = dach; w0, w1 = B / 2 * .93, B / 2 * .74; q = [(xa, ya, w0), (xb, yb, w1), (xc, yc, w1), (xd, yd, w0)]; V = [(x, y, s * w) for s in (-1, 1) for x, y, w in q]; N.add(V, [(0, 1, 2, 3)[::-1], (4, 5, 6, 7), (0, 1, 5, 4)[::-1], (2, 3, 7, 6)[::-1]], '#0d131b', 'scheibe')
    N.box(xc - xb + .06, .035, w1 * 2 + .03, (xb + xc) / 2, max(yb, yc) + .012, 0, '#ffffff', 'lack', .015)
    for s in (-1, 1):
        for p, r_ in (((xa, ya, w0), (xb, yb, w1)), ((xd, yd, w0), (xc, yc, w1))): N.tube([(p[0], p[1], s * p[2]), (r_[0], r_[1] + .01, s * r_[2])], .022, '#ffffff', 'lack', 6)
        for f in fenster: t = .5; N.tube([(f, ya, s * (w0 + .003)), (f + .03, yb, s * (w1 + .003))], .016, '#ffffff', 'lack', 6)
        for x in rs: rad(N, x, s * (B / 2 - .06)); N.cyl(.235, .02, x, .2, s * (B / 2 - .005), '#0c0d10', 'matt', 26, (pi / 2, 0, 0))
        N.box(.02, .07, .16, prof[-1][0] + .0, .36, s * B * .33, '#fff6dd', 'licht', .006); N.box(.02, .07, .16, prof[0][0] - .0, .4, s * B * .34, '#ff2a22', 'licht', .006); N.box(.08, .06, .07, dach[3][0] - .12, ya + .05, s * (B / 2 + .03), '#ffffff', 'lack', .02); N.box(L * .7, .03, .012, 0, .17, s * (B / 2 + .002), '#22262d', 'matt', .004)
        for f in fenster: N.box(.1, .018, .012, f - .1, ya - .07, s * (B / 2 + .004), '#c9ced6', 'metall', .004)
    N.box(.02, .07, .34, prof[-1][0] + .008, .2, 0, '#14171c', 'matt', .004); N.box(.012, .06, .26, prof[-1][0] + .016, .28, 0, W_, 'satin', .002); N.box(.012, .06, .26, prof[0][0] - .016, .3, 0, W_, 'satin', .002); return N
@welt
def auto1(): return auto([(-1.3, .16, .42, .86), (-1.24, .12, .52, .96), (-.9, .1, .56, 1), (.3, .1, .55, 1), (.85, .1, .52, 1), (1.2, .12, .45, .94), (1.3, .15, .36, .82)], [(-1.12, .55), (-.72, .9), (.1, .9), (.62, .54)], 2.6, 1.1, (-.82, .82), (-.25,))
auto1.__doc__ = 'Limousine'; G['auto1'] = 'welt'
@welt
def auto2(): return auto([(-1.12, .16, .5, .9), (-1.08, .12, .58, .98), (-.7, .1, .6, 1), (.3, .1, .58, 1), (.75, .1, .55, .99), (1.02, .12, .47, .93), (1.1, .15, .38, .84)], [(-1.06, .59), (-.9, 1.0), (.1, 1.0), (.58, .57)], 2.2, 1.08, (-.7, .7), (-.3,))
G['auto2'] = 'welt'
@welt
def auto3(): return auto([(-1.5, .2, .62, .9), (-1.45, .15, .7, .99), (-.9, .14, .71, 1), (.4, .14, .7, 1), (.9, .14, .66, 1), (1.3, .16, .58, .96), (1.4, .18, .46, .88)], [(-1.42, .7), (-1.25, 1.16), (.25, 1.16), (.72, .69)], 2.9, 1.2, (-.92, .92), (-.6, .0))
G['auto3'] = 'welt'
@welt
def laster():
    N = Netz(); N.box(4.3, .14, 1.5, -.1, .46, 0, '#23262d', 'matt', .02); N.box(3.1, 1.75, 1.9, -.72, 1.42, 0, '#f6f7f9', 'satin', .03); [N.box(3.12, .05, 1.92, -.72, y, 0, LG, 'metall', .008) for y in (.56, 2.28)]; [N.box(.05, 1.7, 1.92, x, 1.42, 0, LG, 'metall', .008) for x in (-2.26, .82)]
    N.extr([(.95, .5), (2.2, .5), (2.22, 1.05), (2.02, 1.72), (1.85, 1.88), (.95, 1.9)], 1.8, '#ffffff', 'lack', b=.06); N.quad((2.235, 1.1, .78), (2.235, 1.1, -.78), (2.05, 1.72, -.7), (2.05, 1.72, .7), '#0d131b', 'scheibe'); [N.extr([(1.25, 1.1), (1.98, 1.1), (1.88, 1.68), (1.25, 1.68)], .012, '#0d131b', 'scheibe', (0, 0, s * .905)) for s in (-1, 1)]
    N.box(.06, .16, 1.7, 2.24, .55, 0, '#23262d', 'satin', .02); [N.box(.03, .12, .24, 2.25, .76, s * .66, '#fff6dd', 'licht', .01) for s in (-1, 1)]; [N.box(.03, .2, .1, -2.29, .6, s * .84, '#ff2a22', 'licht', .01) for s in (-1, 1)]; N.box(.02, .2, .9, 2.245, .84, 0, '#15181d', 'matt', .01); [N.box(.06, .26, .14, 2.02, 1.35, s * 1.02, BK, 'satin', .02) for s in (-1, 1)]; [N.box(.1, .02, .012, 1.3, .98, s * .91, MG, 'metall') for s in (-1, 1)]
    for s in (-1, 1): N.box(1.5, .2, .03, -.3, .42, s * .88, LG, 'metall', .01); [rad(N, x, s * .74, .33, .24) for x in (-1.55, 1.55)]
    N.box(.03, 1.5, .015, -2.285, 1.4, 0, DG, 'satin'); [N.box(.03, 1.5, .02, -2.3, 1.4, s * .25, MG, 'metall') for s in (-1, 1)]; return N
G['laster'] = 'welt'
def haus(w, et, c, akz, laden, stil, d=3.0):
    """Stadthaus mit Ladenfront: et Etagen, c = Putzfarbe ('' = Ziegel), Fenster mit Laibung, Gesims, Dach. Front = +z"""
    N = Netz(); eg, h = 1.9, 1.55; H = eg + et * h; kl = 'ziegel' if c == '' else 'putzw'; cc = '#ffffff' if c == '' else c
    def wd(x0, x1, y0, y1, z=0): N.quad((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z), cc, kl, [(x / 1.6, y / 1.6) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))])
    nf = max(2, round(w / 1.25)); fw, fh = .62, .98; st = w / nf
    for e in range(et):
        y0 = eg + e * h; fy = y0 + .3; wd(-w / 2, w / 2, y0, fy); wd(-w / 2, w / 2, fy + fh, y0 + h)
        for i in range(nf):
            x = -w / 2 + (i + .5) * st; wd(-w / 2 if i == 0 else x - st + fw / 2, x - fw / 2, fy, fy + fh); i == nf - 1 and wd(x + fw / 2, w / 2, fy, fy + fh); z = -.13
            for a, b in (((x - fw / 2, fy, 0), (x - fw / 2, fy + fh, 0)), ((x + fw / 2, fy + fh, 0), (x + fw / 2, fy, 0)), ((x + fw / 2, fy, 0), (x - fw / 2, fy, 0)), ((x - fw / 2, fy + fh, 0), (x + fw / 2, fy + fh, 0))): N.quad(a, b, (b[0], b[1], z), (a[0], a[1], z), np.array(lin(c or '#a65a40')) * .75, 'matt')
            N.quad((x - fw / 2, fy, z), (x + fw / 2, fy, z), (x + fw / 2, fy + fh, z), (x - fw / 2, fy + fh, z), ['#ffd9a0', '#ffe9c8', '#cfe4ff'][(i * 3 + e * 5 + stil) % 3], 'fenster', ((i % 2, 0), (i % 2 + 1, 0), (i % 2 + 1, 1), (i % 2, 1)))
            [N.box(a, b, .04, x + p, fy + q, z + .02, '#fbfbf9', 'satin', .004) for a, b, p, q in ((.05, fh, -fw / 2 + .025, fh / 2), (.05, fh, fw / 2 - .025, fh / 2), (fw, .05, 0, .025), (fw, .05, 0, fh - .025), (.035, fh, 0, fh / 2), (fw, .03, 0, fh * .68))]; N.box(fw + .16, .06, .14, x, fy - .03, .04, '#f4f1ea', 'matt', .01)
            if stil % 2 == 0: N.box(fw + .18, .1, .07, x, fy + fh + .06, .03, '#f4f1ea', 'matt', .012)
            if stil == 1 and (i + e) % 2 == 0: N.box(fw + .1, .11, .15, x, fy + .05, .1, '#6b4a2e', 'matt', .01); [N.sph(.05, .05, .05, x - .27 + k * .09, fy + .14, .11, ['#e0325a', '#ffd24a', '#3f8a3a'][k % 3], 'matt', 7, 5) for k in range(7)]
            if stil == 2: [N.box(.2, fh, .03, x + s * (fw / 2 + .11), fy + fh / 2, .02, akz, 'matt', .008) for s in (-1, 1)]
        if stil == 3 and e: [N.box(1.1, .05, .45, x, fy - .1, .22, '#d8d5ce', 'matt') or [N.tube([(x - .52 + k * .13, fy - .08, .42), (x - .52 + k * .13, fy + .36, .42)], .008, BK, 'satin', 4, cap=False) for k in range(9)] and N.box(1.1, .03, .03, x, fy + .37, .42, BK, 'satin') for x in (0,)]
    wd(-w / 2, -w / 2 + .15, 0, eg); wd(w / 2 - .15, w / 2, 0, eg); wd(-w / 2, w / 2, eg - .12, eg); N.box(w - .28, .42, .1, 0, eg - .34, .05, akz, 'satin', .012); N.box(w - .3, .32, .06, 0, .16, -.02, akz, 'satin', .01); tx = w / 2 - .75
    N.quad((-w / 2 + .15, .3, -.08), (w / 2 - .15, .3, -.08), (w / 2 - .15, eg - .5, -.08), (-w / 2 + .15, eg - .5, -.08), '#ffe2b0', 'fenster', ((0, 0), (2, 0), (2, 1), (0, 1))); [N.box(.07, eg - .5, .08, x, (eg - .5) / 2 + .05, -.02, akz, 'satin', .01) for x in np.linspace(-w / 2 + .18, w / 2 - .18, nf + 1)]; N.box(.7, 1.42, .05, tx, .71, 0, akz, 'satin', .01); N.box(.52, 1.1, .02, tx, .82, .022, '#26343f', 'scheibe', .004); N.box(.02, .2, .04, tx - .28, .72, .05, '#d9b25a', 'metall')
    if laden: [N.box((w - .4) / 12 + .002, .02, .8, -w / 2 + .2 + (k + .5) * (w - .4) / 12, eg - .68, .38, akz if k % 2 else '#fbf8f0', 'matt', .003, (.38, 0, 0)) for k in range(12)]
    N.box(w + .1, .12, .18, 0, eg + .02, .05, '#f0ece3', 'matt', .02); N.box(w + .16, .2, .3, 0, H + .1, .06, '#f0ece3', 'matt', .03)
    for s in (-1, 1): N.quad(*[(s * w / 2, y, z) for z, y in (((0, 0), (-d, 0), (-d, H), (0, H)) if s > 0 else ((-d, 0), (0, 0), (0, H), (-d, H)))], cc, kl, ((0, 0), (d / 1.6, 0), (d / 1.6, H / 1.6), (0, H / 1.6)))
    dc = ['#7a3b2c', '#3f4650', '#8a4630', '#4a4f58'][stil]; rh = 1.1
    if stil == 3: N.box(w, .1, d, 0, H + .05, -d / 2, '#6b7078', 'matt')
    else: N.quad((-w / 2 - .1, H + .18, .22), (w / 2 + .1, H + .18, .22), (w / 2 + .1, H + .18 + rh, -d * .45), (-w / 2 - .1, H + .18 + rh, -d * .45), dc, 'matt'); N.box(.34, .8, .34, w * .3, H + 1.1, -d * .35, '#8a4a38', 'matt', .02); [(N.box(.66, .74, .7, x, H + .62, -.55, '#f0ece3', 'matt', .02), N.quad((x - .24, H + .36, -.195), (x + .24, H + .36, -.195), (x + .24, H + .88, -.195), (x - .24, H + .88, -.195), '#ffe2b0', 'fenster'), N.box(.8, .08, .9, x, H + 1.03, -.5, dc, 'matt', .02)) for x in (-w * .22, w * .1)]
    N.tube([(-w / 2 + .06, .1, .05), (-w / 2 + .06, H, .05)], .035, '#8b939c', 'metall', 8); return N
for nm, a in dict(haus1=(4.6, 3, '#f0d9b0', '#1f5a3c', 1, 0), haus2=(5.2, 2, '', '#22324a', 1, 1), haus3=(4.0, 3, '#cfe0ea', '#8a2b2b', 0, 2), haus4=(6.0, 4, '#e8e3da', '#2b2f36', 1, 3), haus5=(4.8, 2, '#f2c9b4', '#5a3a7a', 1, 0)).items(): M[nm] = (lambda a=a: haus(*a)); G[nm] = 'welt'
def krone(N, n, r, y, ry, cs, sz=.34):   # Laubkrone aus kleinen Blattbüscheln (Karten mit Blatt-Textur)
    for i in range(n):
        u = rng.standard_normal(3); u /= np.linalg.norm(u); rr = rng.uniform(.62, 1) ** .5; c = np.array([u[0] * r * rr, y + u[1] * ry * rr, u[2] * r * rr]); s = sz * rng.uniform(.75, 1.25); a = rng.standard_normal(3); a = np.cross(u, a); a /= np.linalg.norm(a); b = np.cross(u, a); a = a + u * rng.uniform(-.5, .5); k = lin(cs[i % len(cs)]) * (.55 + .45 * (u[1] * .5 + .5)) * (.6 + .5 * rr) * rng.uniform(.85, 1.15); N.quad(c - a * s / 2 - b * s / 2, c + a * s / 2 - b * s / 2, c + a * s / 2 + b * s / 2, c - a * s / 2 + b * s / 2, np.clip(k, 0, 1), 'laub')
@welt
def baum1():
    N = Netz(); N.tube([(0, 0, 0), (.02, .5, .01), (-.02, 1.1, 0), (.02, 1.9, .02)], [.13, .09, .075, .04], '#5b4632', n=9)
    for a in (.3, 2.2, 4.1, 5.4): N.tube([(0, 1.1 + a * .06, 0), (math.sin(a) * .3, 1.55 + a * .04, math.cos(a) * .3), (math.sin(a) * .6, 2.0, math.cos(a) * .6)], [.05, .03, .012], '#5b4632', n=6)
    krone(N, 300, .92, 2.2, .85, ['#4f8a35', '#3d7529', '#6aa544', '#2f6122'], .42); return N
G['baum1'] = 'welt'
@welt
def baum2():
    N = Netz(); N.tube([(0, 0, 0), (-.02, .9, .01), (.01, 2.3, 0)], [.1, .07, .025], '#8a8272', n=9); krone(N, 230, .55, 2.0, 1.2, ['#6aa544', '#85b955', '#4f8a35'], .34); return N
G['baum2'] = 'welt'
@welt
def hecke(): N = Netz(); [krone(N, 42, .34, .3, .3, ['#3d7529', '#4f8a35', '#2f6122'], .26) or setattr(N, 'v', N.v[:-42] + [v + (x, 0, 0) for v in N.v[-42:]]) for x in (-.6, -.2, .2, .6)]; N.box(1.7, .18, .5, 0, .09, 0, '#b9b2a4', 'matt', .02); return N
G['hecke'] = 'welt'
@welt
def laterne(): N = Netz(); N.lathe([(0, 0), (.11, 0), (.11, .05), (.06, .12), (.045, .5), (.035, .55), (.03, 2.5), (0, 2.5)], 14, '#23272e', 'satin'); N.tube([(0, 2.45, 0), (.05, 2.72, 0), (.22, 2.82, 0), (.42, 2.8, 0)], .022, '#23272e', 'satin', 8); N.extr([(-.2, 0), (.2, 0), (.14, .07), (-.14, .07)], .17, '#23272e', 'satin', (.48, 2.76, 0), b=.01); N.box(.32, .012, .13, .48, 2.755, 0, '#ffffff', 'licht', .003); return N
G['laterne'] = 'welt'
@welt
def bank(): N = Netz(); [brett(N, 1.1, .03, .075, 0, .3, -.1 + k * .09, '#b07a42') for k in range(4)]; [brett(N, 1.1, .07, .025, 0, .42 + k * .1, -.16 - k * .025, '#b07a42') for k in range(2)]; [N.tube([(x, 0, .18), (x, .28, .18), (x, .28, -.13), (x, .6, -.2)], .018, '#23272e', 'satin', 7) and N.tube([(x, 0, -.15), (x, .28, -.12)], .018, '#23272e', 'satin', 7) for x in (-.45, .45)]; return N
G['bank'] = 'welt'
@welt
def tonne(): N = Netz(); N.lathe([(0, 0), (.13, 0), (.16, .03), (.17, .5), (.175, .52), (.15, .6), (.06, .63), (0, .63)], 20, '#2f6a4a', 'satin'); [N.box(.012, .4, .012, math.sin(a) * .172, .27, math.cos(a) * .172, '#24543a', 'satin', .003) for a in np.linspace(0, 2 * pi, 14, endpoint=False)]; N.box(.16, .07, .02, 0, .5, .165, BK, 'matt'); return N
G['tonne'] = 'welt'
@welt
def tisch(): N = Netz(); N.cyl(.29, .028, 0, .46, 0, '#efe9df', 'satin', 32); N.cyl(.022, .44, 0, .23, 0, '#23272e', 'satin'); N.lathe([(0, 0), (.17, 0), (.16, .015), (.03, .03), (0, .03)], 24, '#23272e', 'satin'); N.cyl(.035, .05, .1, .5, .06, W_, 'satin', 14); N.cyl(.055, .006, .1, .477, .06, W_, 'satin', 16); return N
G['tisch'] = 'welt'
@welt
def stuhl(): N = Netz(); N.cyl(.14, .03, 0, .29, 0, '#c9905a', 'satin', 20); N.tube([(math.sin(a) * .13, .31 + .27 * math.cos((a - pi) * .62) ** .5, math.cos(a) * .13) for a in np.linspace(pi - 1.5, pi + 1.5, 13)], .011, '#8a5a30', 'satin', 7); [N.tube([(math.sin(a) * .1, .28, math.cos(a) * .1), (math.sin(a) * .14, 0, math.cos(a) * .14)], .011, '#8a5a30', 'satin', 6) for a in np.arange(4) * pi / 2 + .78]; [N.tube([(math.sin(a) * .125, .29, math.cos(a) * .125), (math.sin(a) * .13, .31 + .27 * math.cos((a - pi) * .62) ** .5, math.cos(a) * .13)], .007, '#8a5a30', 'satin', 6) for a in (pi - .7, pi, pi + .7)]; return N
G['stuhl'] = 'welt'
@welt
def sonnenschirm():
    N = Netz(); N.cyl(.018, 1.5, 0, .75, 0, W_, 'satin'); N.cyl(.16, .05, 0, .025, 0, MG, 'matt'); n = 8
    for k in range(n): a, b = 2 * pi * k / n, 2 * pi * (k + 1) / n; P = [(0, 1.62, 0)] + [(math.sin(t) * .8, 1.34, math.cos(t) * .8) for t in (a, b)] + [(math.sin(t) * .8, 1.25, math.cos(t) * .8) for t in (a, b)]; N.add(P, [(0, 1, 2), (1, 3, 4, 2)], '#c8303c' if k % 2 else '#fbf6ea', 'blatt')
    return N
G['sonnenschirm'] = 'welt'
@welt
def stapler():
    N = Netz(); N.box(1.1, .36, .62, -.15, .36, 0, '#f2a900', 'satin', .05); N.box(.3, .42, .6, -.62, .44, 0, '#33383f', 'satin', .06); N.box(.3, .08, .34, -.25, .6, 0, BK, 'matt', .03); N.box(.08, .36, .34, -.42, .78, 0, BK, 'matt', .03, (0, 0, .12)); [N.tube([(.2, .5, s * .27), (.1, 1.32, s * .26), (-.5, 1.32, s * .26), (-.6, .6, s * .27)], .022, '#33383f', 'satin', 7) for s in (-1, 1)]; N.box(.7, .03, .58, -.2, 1.34, 0, '#33383f', 'satin'); [N.box(.05, 1.35, .05, .5, .74, s * .2, MG, 'metall') for s in (-1, 1)]; [N.box(.5, .02, .07, .78, .06, s * .15, MG, 'metall') for s in (-1, 1)]; N.box(.03, .3, .5, .55, .2, 0, '#33383f', 'satin'); N.tube([(.15, .55, 0), (.05, .78, 0)], .014, BK, 'satin'); N.lathe([(.07, -.008), (.085, 0), (.07, .008)], 16, BK, 'satin', (.05, .79, 0), (0, 0, -.5))
    for s in (-1, 1): rad(N, .28, s * .28, .17, .12); rad(N, -.55, s * .26, .14, .1)
    N.cyl(.035, .05, -.45, 1.38, 0, '#ff9a1f', 'licht'); return N
if __name__ == '__main__':
    want = sys.argv[1:] or ['moebel', 'welt']
    for g in want:
        leer(); tot = 0
        for k, fn in M.items():
            if G[k] != g: continue
            n = fn(); big = k.startswith('haus') or k.startswith('baum') or k == 'hecke'
            if not k.startswith('baum') and k != 'hecke': n.ao(28, .9 if big else .45, .7)
            o = n.mesh(k, 35); t = sum(len(p.vertices) - 2 for p in o.data.polygons); tot += t; print(k, t, sorted(set(n.k)))
        print(g, 'gesamt', tot); glb(OUT / (g + '.glb'))
