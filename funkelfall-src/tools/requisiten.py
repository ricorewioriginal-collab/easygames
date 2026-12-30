"""Weltobjekte und Gegenstaende."""
from sdf import *
from modelle import model
import modelle
M = {}
def prop(vox, floor=0):
    def w(fn): M[fn.__name__] = (fn, vox, 1, None, floor); return fn
    return w
rng = np.random.RandomState
def leaves(part, pts, col, top, y0, y1, m=0):
    for x, y, z, r in pts: part.add(lump(sphere(r), 3.2/r*.5, r*.05), col, (x, y, z), k=.12, top=(top, y0, y1), m=m)
    return part
# ---- Sonnenwiesen ----
@prop(.09)
def baum1():
    a = Part(k=.12).add(cap((0, -.1, 0), (.05, 1.3, 0), .2, .13), '#8a5a3c', k=0, top=('#b07a4e', 0, 1.2)).add(cap((0, .05, 0), (.35, -.1, .2), .12, .06), '#8a5a3c').add(cap((0, .05, 0), (-.3, -.1, .2), .12, .06), '#8a5a3c')
    return [a, leaves(Part(k=.2), [(0, 2.1, 0, .85), (.65, 1.75, .15, .55), (-.65, 1.8, .1, .6), (.1, 1.75, .6, .55), (0, 1.8, -.6, .55), (.15, 2.75, 0, .55)], '#2f9e4a', '#a9e35a', 1.3, 3.1)]
@prop(.09)
def baum2():
    a = Part(k=.12).add(cap((0, -.1, 0), (0, 1.1, 0), .17, .11), '#8a5a3c', k=0, top=('#b07a4e', 0, 1.2))
    return [a, leaves(Part(k=.25), [(0, 1.6, 0, .7), (0, 2.3, 0, .58), (0, 2.95, 0, .4), (0, 3.4, 0, .2)], '#1f9468', '#8fe08a', 1.1, 3.4)]
@prop(.055)
def busch(): return [leaves(Part(k=.12), [(0, .22, 0, .36), (.35, .16, .05, .26), (-.36, .17, 0, .27), (.05, .15, .28, .24)], '#2f9e4a', '#a5e25c', 0, .6).paint(sphere(.055), '#ff6f91', (.15, .5, .2), soft=.02).paint(sphere(.055), '#ff6f91', (-.3, .35, .2), soft=.02).paint(sphere(.055), '#ff6f91', (.4, .3, .22), soft=.02)]
def blume(col, mid):
    s = Part(k=.02).add(cap((0, 0, 0), (0, .3, 0), .022, .018), '#3fae4a', k=0).add(ell(.1, .018, .04), '#4fc455', (.09, .1, 0), (0, 0, 25)).add(ell(.1, .018, .04), '#4fc455', (-.09, .13, 0), (0, 0, -25))
    b = Part(k=.015)
    for i in range(5): a = i * 1.2566; b.add(ell(.06, .025, .075), col, (np.sin(a) * .085, .33, np.cos(a) * .085), (0, np.degrees(a), 0), k=.01)
    return [s, b.add(sphere(.05), mid, (0, .345, 0), k=0)]
@prop(.022)
def blume1(): return blume('#ff7fae', '#ffd84d')
@prop(.022)
def blume2(): return blume('#ffffff', '#ffb52e')
@prop(.022)
def blume3(): return blume('#8f8bff', '#fff0a0')
@prop(.09)
def muehle():
    t = Part(k=.05).add(cyl(1.0, 1.7, .1, .68), '#fff1d6', (0, 1.6, 0), k=0).add(cyl(1.08, .22, .08), '#a7a3b8', (0, .15, 0)).add(cyl(.8, .55, .05, .12), '#e8543f', (0, 3.75, 0), k=0, top=('#ff8a5c', 3.2, 4.3)).add(cyl(.86, .07, .05), '#c23f38', (0, 3.25, 0), k=0)
    t.paint(box(.3, .5, .4, .12), '#8a5a3c', (0, .75, .95)).paint(sphere(.2), '#5fc9e8', (0, 2.3, .75), m=.4).add(cap((0, 2.95, .5), (0, 2.95, 1.05), .1, .1), '#8a5a3c', k=0); return [t]
@prop(.075, None)
def fluegel():
    p = Part(k=0).add(sphere(.17), '#ffc93d', m=.3)
    for i in range(4): p.add(box(.05, .95, .04, .02), '#8a5a3c', rot(0, 0, i*90) @ np.array([0, .95, 0]), (0, 0, i*90)).add(box(.22, .7, .03, .025), '#fffdf4', rot(0, 0, i*90) @ np.array([.2, 1.15, .03]), (0, 0, i*90)).paint(box(.3, .12, .2), '#ff7f6b', rot(0, 0, i*90) @ np.array([.2, 1.62, .03]), (0, 0, i*90))
    return [p]
@prop(.07)
def fels(): return [Part(k=.12).add(lump(ell(.55, .4, .48), 3.4, .06), '#8f95ae', (0, .22, 0), top=('#c3cbd9', .1, .6)).add(lump(ell(.3, .24, .3), 4, .04), '#8f95ae', (.5, .1, .15), top=('#c3cbd9', .1, .6))]
@prop(.05)
def zaun():
    p = Part(k=.0)
    for x in (-.7, 0, .7): p.add(cap((x, 0, 0), (x, .62, 0), .085, .075), '#fff3dd')
    return [p.add(cap((-1, .42, .02), (1, .42, .02), .05), '#f3dfc0').add(cap((-1, .2, .02), (1, .2, .02), .05), '#f3dfc0')]
# ---- Glitzerwald ----
def pilz(h, r, col, top, dots, m=.25):
    p = Part(k=.08).add(cap((0, 0, 0), (0, h, 0), r*.3, r*.22), '#efe2ff', k=0, top=('#ffffff', 0, h)); c = Part(k=.08).add(ell(r, r*.62, r), col, (0, h, 0), k=0, m=m, top=(top, h, h+r*.6)).sub(ell(r*.92, r*.35, r*.92), (0, h-r*.3, 0))
    for i in range(7): a = i*2.4; e = .35+.5*((i*37) % 10)/10; c.paint(sphere(r*(.12+.05*(i % 3))), dots, (np.sin(a)*r*np.cos(e), h+r*.62*np.sin(e), np.cos(a)*r*np.cos(e)), soft=.02, m=.75)
    return [p, c]
@prop(.085)
def pilz1(): return pilz(1.9, 1.15, '#8a3fc9', '#e06be8', '#b8fff0')
@prop(.075)
def pilz2(): return pilz(1.1, .8, '#1f7fb8', '#5fe0e0', '#fff4a8')
@prop(.04)
def pilz3(): return pilz(.35, .28, '#e0508f', '#ff9ac0', '#fff4c9')
@prop(.1)
def waldbaum():
    a = Part(k=.18).add(cap((0, -.2, 0), (.15, 1.4, .1), .33, .22), '#4b3a6e', k=0, top=('#7a5fa8', 0, 2)).add(cap((.15, 1.4, .1), (-.15, 2.6, 0), .22, .16), '#4b3a6e', top=('#7a5fa8', 0, 2)).add(cap((.1, 1.7, 0), (.95, 2.4, .2), .12, .07), '#4b3a6e')
    for x, z in ((.55, .3), (-.55, .2), (0, -.6)): a.add(cap((0, .2, 0), (x, -.15, z), .17, .07), '#4b3a6e')
    return [a, leaves(Part(k=.25), [(-.15, 3.1, 0, .95), (.6, 2.95, .2, .6), (-.85, 2.9, .1, .6), (-.1, 2.9, -.7, .6), (-.1, 3.8, 0, .6), (1.05, 2.55, .2, .42)], '#1c6f78', '#5ff0b8', 2.3, 4.2)]
@prop(.045)
def laterne():
    p = Part(k=.02).add(cap((0, 0, 0), (0, 1.5, 0), .06, .05), '#5a4a86', k=0).add(cap((0, 1.5, 0), (.35, 1.62, 0), .045), '#5a4a86').add(cyl(.17, .05, .02), '#5a4a86', (0, .04, 0)).add(cyl(.17, .05, .03, .08), '#5a4a86', (.35, 1.52, 0), k=0).add(cyl(.12, .03, .02), '#5a4a86', (.35, 1.1, 0), k=0)
    return [p, Part(k=0).add(ell(.16, .2, .16), '#ffe27a', (.35, 1.3, 0), m=.85)]
@prop(.045)
def farn():
    p = Part(k=.02)
    for i in range(7): a = i*.9; d = np.array([np.sin(a), 0, np.cos(a)]); p.add(cap((0, 0, 0), d*.35+np.array([0, .4, 0]), .05, .045), '#1f8f7f', top=('#7ff5c8', .1, .6)).add(cap(d*.35+np.array([0, .4, 0]), d*.65+np.array([0, .3, 0]), .045, .012), '#1f8f7f', top=('#7ff5c8', .1, .6))
    return [p]
# ---- Korallenbucht ----
def koralle(seed, col, top):
    r = rng(seed); p = Part(k=.05)
    def br(a, d, l, w, n):
        b = a + d*l; p.add(cap(a, b, w, w*.85), col, top=(top, .3, 1.7))
        if n:
            o = r.uniform(0, 6.28); c = 3 if n > 1 else 2
            for i in range(c): t = o + i*6.283/c; e = np.array([np.sin(t)*.75, .8, np.cos(t)*.75]); e = e*.75 + d*.45; br(b, e/np.linalg.norm(e), l*.8, w*.75, n-1)
    br(np.array([0, -.1, 0]), np.array([0, 1., 0]), .55, .15, 2); return [p]
@prop(.055)
def koralle1(): return koralle(3, '#ff5f7f', '#ffc0a0')
@prop(.055)
def koralle2(): return koralle(8, '#8f5fe8', '#7fe0ff')
@prop(.09)
def palme():
    p = Part(k=.05); pts = [np.array([.55*(t**1.7), 2.9*t, 0]) for t in np.linspace(0, 1, 8)]
    for i in range(7): p.add(cap(pts[i], pts[i+1], .19-.012*i, .15-.012*i), '#c98f56' if i % 2 else '#a9713f', k=.01)
    l = Part(k=.06)
    for i in range(7):
        a = i*.8976; d = np.array([np.sin(a), 0, np.cos(a)]); o = pts[-1]
        l.add(cap(o, o+d*.75+np.array([0, .28, 0]), .13, .19), '#1fa868', top=('#8fea6a', 2.3, 3.3)).add(cap(o+d*.75+np.array([0, .28, 0]), o+d*1.6+np.array([0, -.25, 0]), .19, .03), '#1fa868', top=('#8fea6a', 2.3, 3.3))
    return [p, l, Part(k=0).add(sphere(.17), '#7a4a2c', (.72, 2.7, .1)).add(sphere(.17), '#7a4a2c', (.45, 2.68, .17))]
@prop(.04)
def muschel():
    p = Part(k=.03)
    for i in range(7): a = (i-3)*.34; p.add(cap((0, .06, 0), (np.sin(a)*.42, .1+np.cos(a)*.38, -.05), .05, .085), '#ff9fc0' if i % 2 else '#ffd9e6')
    return [p, Part(k=0).add(sphere(.11), '#ffffff', (0, .12, .16), m=.45)]
@prop(.04)
def seestern(): return [Part(k=.0).add(star(.42, .42, .07, .06), '#ff9a3d', (0, .08, 0), (90, 0, 0), top=('#ffd06a', .05, .16))]
@prop(.09)
def segel():
    h = Part(k=.05).add(ell(.95, .75, 1.9), '#b5713f', (0, .55, 0), top=('#d99455', 0, 1)).sub(box(1.3, .7, 2.2), (0, 1.35, 0)).sub(ell(.75, .5, 1.6), (0, .75, 0)); h.paint(box(2, .09, 3), '#fff1d6', (0, .52, 0))
    m = Part(k=0).add(cap((0, .3, .1), (0, 3.6, .1), .09, .07), '#8a5a3c').add(cap((-.95, 3.1, .1), (.95, 3.1, .1), .06), '#8a5a3c'); s = Part(k=0).add(box(.9, 1.0, .06, .05), '#fffaf0', (0, 2.05, .24)).paint(star(.45, .5, .3, .03), '#ff6a5a', (0, 2.05, .24)); return [h, m, s]
# ---- Frosthoehen ----
@prop(.09)
def tanne():
    a = Part(k=0).add(cap((0, -.1, 0), (0, .8, 0), .17, .14), '#7a5a4e'); b = Part(k=.05)
    for y, r, h in ((.85, 1.0, .5), (1.55, .8, .48), (2.2, .58, .45), (2.8, .36, .42)): b.add(cyl(r, h, .08, r*.18), '#2f7f86', (0, y+.1, 0), k=.02, top=('#4fb0a8', y-.4, y+.3)); b.paint(cyl(r*1.02, h*.62, .05, r*.16), '#f4fcff', (0, y+h*.62, 0), soft=.05)
    return [a, b]
@prop(.13)
def eis1():
    p = Crystals()
    for x, z, r, h, a in ((0, 0, .32, 1.9, 0), (.38, .1, .22, 1.2, -20), (-.36, .05, .24, 1.35, 18), (.05, .35, .17, .8, 5)): p.gem(r, h, 6, '#4fb4ee', (x, 0, z), (0, 0, a), m=.5, top=('#dff8ff', .1, 1.5))
    return [p]
@prop(.06)
def schneemann():
    p = Part(k=.05).add(sphere(.5), '#f4fbff', (0, .42, 0), k=0).add(sphere(.36), '#ffffff', (0, 1.1, 0)); d = Part(k=0, vox=.03).add(cap((0, 1.12, .32), (0, 1.1, .62), .06, .015), '#ff8a3d')
    for x, y, z, r in ((.13, 1.22, .31, .05), (-.13, 1.22, .31, .05), (0, .6, .47, .05), (0, .38, .49, .05)): d.add(sphere(r), '#22304f', (x, y, z), m=.3)
    return [p, d, Part(k=.02).add(torus(.3, .09), '#e8485f', (0, .84, 0), k=0).add(cap((.2, .8, .25), (.28, .5, .42), .08), '#e8485f'), Part(k=0).add(cyl(.42, .04, .03), '#33406f', (0, 1.4, 0)).add(cyl(.26, .2, .04), '#33406f', (0, 1.6, 0))]
# ---- Glutgipfel ----
@prop(.09)
def glutfels(): return [Part(k=.15).add(lump(cap((0, -.2, 0), (.1, 1.9, 0), .6, .2), 2.4, .09), '#4a2f3c', k=0, top=('#8a4a48', .3, 2)).add(lump(cap((.6, -.2, .1), (.75, 1.0, .1), .4, .13), 2.6, .07), '#4a2f3c', top=('#8a4a48', .3, 2)).paint(torus(.52, .035), '#ff8a2e', (0, .35, 0), (12, 0, 8), soft=.04, m=.85).paint(torus(.4, .03), '#ffb52e', (.05, 1.0, 0), (-10, 0, 14), soft=.04, m=.85)]
@prop(.13)
def glutkristall():
    p = Crystals()
    for x, z, r, h, a in ((0, 0, .26, 1.5, 4), (.33, .1, .18, .95, -24), (-.3, .05, .2, 1.05, 22)): p.gem(r, h, 5, '#ff4a1f', (x, 0, z), (0, 0, a), m=.6, top=('#ffd84d', .2, 1.3))
    return [p]
@prop(.05)
def fackel():
    p = Part(k=.03).add(cyl(.24, .1, .03, .18), '#5a3a48', (0, .1, 0), k=0).add(cap((0, .1, 0), (0, .85, 0), .09, .08), '#7a5060').add(cyl(.13, .14, .03, .28), '#5a3a48', (0, .98, 0))
    return [p, Part(k=.06).add(cap((0, 1.15, 0), (0, 1.6, 0), .17, .02), '#ff7a1f', m=.85, k=0, top=('#fff0a0', 1.2, 1.6)).add(cap((.1, 1.15, 0), (.14, 1.38, 0), .1, .02), '#ff7a1f', m=.85)]
@prop(.08)
def aschebaum():
    a = Part(k=.12).add(cap((0, -.1, 0), (.1, 1.2, 0), .22, .15), '#3a2a35', k=0).add(cap((.1, 1.2, 0), (.65, 2.1, .1), .13, .05), '#3a2a35').add(cap((.05, 1.0, 0), (-.6, 1.9, -.1), .12, .05), '#3a2a35').add(cap((.1, 1.2, 0), (.05, 2.4, -.2), .11, .04), '#3a2a35')
    return [a, Part(k=.05).add(sphere(.24), '#ff6a2e', (.68, 2.2, .1), m=.62, top=('#ffc93d', 2, 2.5)).add(sphere(.2), '#ff6a2e', (-.63, 1.98, -.1), m=.62).add(sphere(.27), '#ff6a2e', (.05, 2.52, -.2), m=.62, top=('#ffc93d', 2.3, 2.8))]
# ---- Sternenhimmel ----
@prop(.08)
def saeule():
    p = Part(k=.02).add(cyl(.42, .12, .04), '#8f86d8', (0, .12, 0), k=0).add(cyl(.28, 1.1, .05, .25), '#e6e2ff', (0, 1.2, 0)).add(cyl(.4, .12, .05), '#8f86d8', (0, 2.35, 0)); p.paint(torus(.28, .05), '#ffd86a', (0, .5, 0), m=.6).paint(torus(.27, .05), '#ffd86a', (0, 1.95, 0), m=.6)
    return [p, Part(k=0).add(star(.32, .5, .07, .05), '#ffd86a', (0, 2.85, 0), m=.72)]
@prop(.07, None)
def planet(): return [Part(k=0).add(sphere(.62), '#6f7dff', m=.3, top=('#ff9ae0', -.4, .6)).paint(torus(.6, .07), '#b8c4ff', (0, .12, 0), (14, 0, 0), soft=.05), Part(k=0).add(torus(1.02, .13, .28), '#ffd86a', r=(14, 0, 18), m=.45)]
@prop(.07)
def sternbusch():
    p = Part(k=.12)
    for x, y, z, r in ((0, .25, 0, .34), (.32, .16, .05, .24), (-.33, .18, 0, .25)): p.add(sphere(r), '#5b57c8', (x, y, z), top=('#a8a0ff', 0, .55))
    for x, y, z in ((.1, .55, .2), (-.3, .38, .2), (.4, .33, .18), (-.05, .3, .36)): p.paint(sphere(.05), '#fff0a0', (x, y, z), soft=.02, m=.85)
    return [p]
@prop(.13)
def nebelkristall():
    p = Crystals()
    for x, z, r, h, a in ((0, 0, .28, 1.8, 0), (.34, .1, .18, 1.1, -22), (-.32, 0, .2, 1.25, 20)): p.gem(r, h, 6, '#7a4fe8', (x, 0, z), (0, 0, a), m=.55, top=('#9ff0ff', .2, 1.5))
    return [p]
# ---- Gegenstaende ----
@prop(.035, None)
def stern():
    p = Part(k=0).add(star(.5, .53, .14, .09), '#ffc825', m=.52, top=('#ffe873', -.3, .5)); return [p.paint(star(.3, .53, .5, .02), '#fff3b0', soft=.03, m=.56)]
INK = '#33200a'
@prop(.03, None)
def funke(): return [Part(k=0).add(star(.24, .46, .06, .04, 4), '#fff0a0', m=.7, top=('#ffd23d', .2, -.2))]
@prop(.035, None)
def herz(): return [Part(k=.05).add(cap((.15, .13, 0), (0, -.2, 0), .19, .07), '#ff4a72', mir=True, m=.45, k=.03, top=('#ff8fa8', -.1, .35)).paint(ell(.05, .07, .4), '#ffd9e2', (-.2, .2, .1), (0, 0, 30))]
@prop(.05)
def feder(): 
    p = Part(k=.05).add(cyl(.36, .1, .05, .28), '#fff1de', (0, .1, 0), k=0).add(torus(.24, .07), '#ffd84d', (0, .25, 0), k=.0).add(torus(.24, .07), '#ffb52e', (0, .38, 0), k=0)
    c = Part(k=0).add(ell(.62, .24, .62), '#ff5f8f', (0, .52, 0), m=.3, top=('#ff9ab8', .45, .75)).sub(box(1, .3, 1), (0, .2, 0))
    for i in range(5): a = i*1.2566; c.paint(sphere(.12), WHITE, (np.sin(a)*.42, .68, np.cos(a)*.42), soft=.02)
    return [p, c.paint(star(.2, .5, .4, .02), '#ffe27a', (0, .76, 0), (90, 0, 0), soft=.02, m=.65)]
WHITE = '#ffffff'
@prop(.05)
def schalter(): return [Part(k=.03).add(cyl(.5, .14, .05, .42), '#6f7bb0', (0, .14, 0), k=0, top=('#aab6e0', 0, .3)).add(torus(.38, .05), '#ffd86a', (0, .29, 0), k=.0, m=.4)]
@prop(.04, None)
def knopf(): return [Part(k=0).add(ell(.32, .17, .32), '#ffffff', m=.45)]
@prop(.055)
def platte(): return [Part(k=.02).add(cyl(.95, .06, .04, .88), '#6f7bb0', (0, .05, 0), k=0, top=('#b9c4ea', 0, .11)).paint(torus(.78, .045), '#ffd86a', (0, .11, 0), m=.4)]
@prop(.05)
def feuer(): 
    p = Part(k=.03).add(cyl(.42, .09, .04), '#6f7bb0', (0, .09, 0), k=0).add(cap((0, .1, 0), (0, .7, 0), .14, .1), '#8f9bd0').add(cyl(.16, .16, .04, .42), '#8f9bd0', (0, .88, 0), top=('#c3cdf5', .7, 1.05)).add(torus(.41, .05), '#ffd86a', (0, 1.03, 0), k=0, m=.4); return [p.sub(ell(.34, .14, .34), (0, 1.08, 0))]
@prop(.045)
def glocke():
    p = Part(k=0).add(cap((-.62, 0, 0), (-.62, 1.5, 0), .09), '#b5713f').add(cap((.62, 0, 0), (.62, 1.5, 0), .09), '#b5713f').add(cap((-.78, 1.55, 0), (.78, 1.55, 0), .1), '#d99455').add(sphere(.12), '#ffd86a', (-.8, 1.55, 0), m=.4, mir=True)
    b = Part(k=.04).add(cyl(.38, .28, .08, .16), '#ffc52e', (0, 1.08, 0), k=0, m=.48, top=('#ffe98f', .8, 1.4)).add(torus(.38, .055), '#ffc52e', (0, .82, 0), m=.48).add(sphere(.09), '#ffb01f', (0, .74, 0), k=0, m=.45); return [p, b]
@prop(.04, None)
def schluessel(): return [Part(k=.03).add(star(.27, .6, .05, .05), '#ffc52e', (0, .35, 0), k=0, m=.5).sub(cyl(.09, .5, .01), (0, .35, 0), (90, 0, 0)).add(cap((0, .12, 0), (0, -.45, 0), .055), '#ffc52e', m=.5).add(box(.11, .04, .045, .02), '#ffc52e', (.12, -.4, 0), m=.5).add(box(.09, .04, .045, .02), '#ffc52e', (.1, -.25, 0), m=.5)]
@prop(.05, None)
def uhr():
    p = Part(k=.02).add(cyl(.5, .09, .05), '#ffc52e', (0, .0, 0), (90, 0, 0), m=.45, k=0).paint(cyl(.4, .4, .01), '#fffaf0', (0, 0, .3), (90, 0, 0), soft=.02).add(sphere(.16), '#ff6f8f', (.32, .48, 0), mir=True, m=.35, k=0).add(cap((.25, -.4, 0), (.38, -.6, 0), .06), '#d99455', mir=True, k=0)
    p.paint(box(.028, .15, .5, .01), '#33406f', (0, .13, .2)).paint(box(.11, .028, .5, .01), '#ff5f6f', (.09, 0, .2)); 
    for i in range(12): a = i*np.pi/6; p.paint(sphere(.028), '#33406f', (np.sin(a)*.33, np.cos(a)*.33, .1))
    return [p]
@prop(.055)
def kiste():
    p = Part(k=0).add(box(.5, .5, .5, .07), '#c98647', (0, .5, 0), top=('#e8ab63', 0, 1)); 
    for r in ((0, 0, 0), (0, 90, 0)): p.add(box(.52, .09, .53, .03), '#9a5f34', (0, .1, 0), r).add(box(.52, .09, .53, .03), '#9a5f34', (0, .9, 0), r)
    return [p.paint(star(.27, .5, 1, .02), '#ffe27a', (0, .5, 0)).paint(star(.27, .5, 1, .02), '#ffe27a', (0, .5, 0), (0, 90, 0))]
@prop(.055)
def kanone():
    b = Part(k=.04).add(cyl(.78, .14, .06, .7), '#5a63a8', (0, .14, 0), k=0, top=('#8f9bd8', 0, .3)).add(ell(.55, .5, .55), '#ff5f7f', (0, .62, 0), m=.35, k=0, top=('#ff9ab0', .4, 1.1)).add(cyl(.38, .5, .06, .46), '#ff5f7f', (0, 1.1, 0), m=.35, top=('#ff9ab0', .6, 1.6)).add(torus(.46, .09), '#ffd23d', (0, 1.6, 0), k=0, m=.4); return [b.sub(cyl(.33, .5, .02), (0, 1.6, 0)).paint(star(.24, .5, .4, .02), '#ffffff', (0, .95, .45), m=.4)]
@prop(.05)
def stachel():
    p = Part(k=0)
    for x in (-.33, .33):
        for z in (-.33, .33): p.add(cap((x, 0, z), (x, .62, z), .21, .02), '#8f9bbd', top=('#f0f6ff', .1, .6), m=.4)
    return [p.add(box(.68, .06, .68, .04), '#5a6390', (0, .04, 0))]
@prop(.05)
def pfeil(): return [Part(k=.0).add(cap((0, 0, 0), (0, 1.0, 0), .07), '#9a5f34').add(box(.42, .2, .06, .05), '#e8ab63', (-.05, .95, .06)).add(cap((.3, .95, .06), (.52, .95, .06), .17, .03), '#e8ab63').paint(box(.24, .035, .2, .02), '#fff6df', (-.08, .95, .1)).paint(sphere(.09), '#fff6df', (.2, .95, .1))]
@prop(.05)
def truhe():
    p = Part(k=0).add(box(.55, .27, .38, .06), '#a3502f', (0, .27, 0), top=('#d9753f', 0, .6)).add(cap((-.5, .56, 0), (.5, .56, 0), .36), '#d9753f', m=.1).add(torus(.37, .05), '#ffc52e', (-.33, .5, 0), (0, 0, 90), m=.45, mir=True).add(box(.58, .05, .41, .03), '#ffc52e', (0, .55, 0), m=.45).add(box(.11, .13, .06, .03), '#ffe27a', (0, .5, .4), m=.6); return [p]
@prop(.05, None)
def kugel(): return [Part(k=0).add(lump(sphere(.5), 3.2, .035), '#ffffff')]
@prop(.05, None)
def blase(): return [Part(k=0).add(sphere(.5), '#ffffff')]
