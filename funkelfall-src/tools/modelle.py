"""Alle Figuren, Gegner, Bosse und Weltobjekte von FUNKELFALL. Ausfuehren: python3 modelle.py [name ...]"""
import sys, json, os, numpy as np
from multiprocessing import Pool
from sdf import *
M = {}
def model(vox, nb=1, bones=None, floor=None):
    def w(fn): M[fn.__name__] = (fn, vox, nb, bones, floor); return fn
    return w

# Knochen der Helden: Drehpunkte
HB = [('root',-1,(0,0,0)),('body',0,(0,.3,0)),('head',1,(0,.52,0)),('armL',1,(.2,.5,0)),('armR',1,(-.2,.5,0)),('footL',0,(.12,.16,0)),('footR',0,(-.12,.16,0)),('eyes',2,(0,.79,.3)),('mouth',2,(0,.62,.33)),('exL',2,(.16,1.0,0)),('exR',2,(-.16,1.0,0)),('tail',1,(0,.36,-.18))]
WHITE, INK = '#ffffff', '#16233f'

def face(iris, dark, y=.79, x=.135, z=.315, s=1.0, mouth=True, brow=None):
    """grosse Augen als eigene Teile, damit sie blinzeln koennen"""
    e = Part(k=0, vox=.0135)
    e.add(ell(.082*s, .118*s, .05), WHITE, (x, y, z), (0, 20, 0), bone=7, mir=True, m=.42, k=0)
    e.paint(ell(.056*s, .088*s, .2), dark, (x*.95, y-.008, z+.03), (0, 20, 0), mir=True, m=.48, soft=.008)
    e.paint(ell(.047*s, .05*s, .2), iris, (x*.95, y-.045, z+.03), (0, 20, 0), mir=True, m=.48, soft=.03)
    e.paint(ell(.03*s, .042*s, .2), INK, (x*.95, y-.012, z+.03), (0, 20, 0), mir=True, m=.48, soft=.01)
    h = Part(k=0, vox=.011)
    for sx in (1, -1): h.add(sphere(.022*s), WHITE, (sx*x*.95 + .02, y+.045, z+.05), bone=7, m=.75, k=0).add(sphere(.011*s), WHITE, (sx*x*.95 - .018, y-.045, z+.053), bone=7, m=.7, k=0)
    r = [e, h]
    if mouth:
        m = Part(k=.01, vox=.0105).add(ell(.066, .062, .024), '#7c1f3d', (0, y-.135, z+.035), (12, 0, 0), bone=8, k=0).sub(box(.1, .05, .1, .012), (0, y-.09, z+.04)).paint(ell(.036, .02, .1), '#ff7f8f', (0, y-.188, z+.05), soft=.008); r.append(m)
    return r

@model(.029, 12, HB, 0)
def kiko():
    T, B, C, N, G = '#1fc7c4', '#0fa3b8', '#fff3d6', '#24509a', '#ffc93d'
    p = Part(k=.07, soft=.13)
    p.add(ell(.345, .32, .315), T, (0, .8, 0), bone=2, top=('#5fe6d2', .75, 1.12))
    p.add(ell(.1, .12, .09), T, (.27, 1.03, -.02), (0, 0, -28), bone=2, mir=True, k=.08)
    p.add(ell(.205, .22, .185), T, (0, .37, 0), bone=1, k=.05)
    p.add(cap((.17, .47, .0), (.31, .36, .05), .062, .072), T, bone=3, bone2=4, mir=True, k=.05)
    p.add(cap((0, .34, -.17), (0, .4, -.36), .07, .045), T, bone=11, k=.05)
    p.paint(ell(.255, .2, .3), C, (0, .715, .2), soft=.016).paint(ell(.14, .17, .2), C, (0, .36, .17), soft=.014)
    p.paint(ell(.055, .07, .06), '#ff9fb4', (.27, 1.04, .05), (0, 0, -28), mir=True, soft=.012)
    p.paint(ell(.045, .028, .2), '#ff9d9d', (.225, .665, .3), mir=True, soft=.03)
    g = Part(k=.03).add(ell(.085, .08, .085), WHITE, (.335, .34, .06), bone=3, bone2=4, mir=True, k=0).add(sphere(.035), WHITE, (.3, .385, .12), bone=3, bone2=4, mir=True, k=.03)
    s = Part(k=.04).add(ell(.105, .085, .155), N, (.125, .085, .045), bone=5, bone2=6, mir=True, k=0, m=.2, top=('#3f77cf', .03, .16)).add(cyl(.085, .05, .02), N, (.12, .16, 0), bone=5, bone2=6, mir=True, k=.04)
    a = Part(k=.02).add(cap((0, 1.1, 0), (0, 1.24, -.03), .024, .018), B, bone=9, k=0)
    st = Part(k=0, vox=.015).add(star(.125, .52, .035, .035), G, (0, 1.335, -.03), bone=9, m=.62)
    sc = Part(k=.04, vox=.018).add(torus(.195, .052, .9), G, (0, .535, 0), (6, 0, 0), bone=1, m=.1).add(cap((.06, .52, -.2), (.2, .38, -.33), .045, .075), G, bone=11, k=.04).add(cap((-.02, .52, -.2), (.03, .3, -.34), .04, .065), '#ffb01f', bone=11, k=.03)
    ts = Part(k=0, vox=.017).add(star(.1, .55, .03, .035), G, (0, .43, -.42), (0, 0, 0), bone=11, m=.6)
    return [p, g, s, a, st, sc, ts] + face('#27b6e0', '#1d5fae', z=.268)

@model(.029, 12, HB, 0)
def mira():
    L, D, C, A, W = '#a98cf0', '#7a5fd0', '#fff0f4', '#5fe3d6', WHITE
    p = Part(k=.07, soft=.13)
    p.add(ell(.325, .31, .3), L, (0, .8, 0), bone=2, top=('#c9b2ff', .75, 1.12))
    p.add(cap((.14, 1.02, 0), (.2, 1.3, -.03), .075, .1), L, bone=9, bone2=10, mir=True, k=.06).add(cap((.2, 1.3, -.03), (.33, 1.5, -.05), .1, .055), L, bone=9, bone2=10, mir=True, k=.09)
    p.add(ell(.18, .215, .165), L, (0, .37, 0), bone=1, k=.05)
    p.add(cap((.15, .47, 0), (.28, .37, .05), .052, .06), L, bone=3, bone2=4, mir=True, k=.05)
    p.add(sphere(.115), W, (0, .33, -.2), bone=11, k=.03)
    p.paint(ell(.23, .165, .3), C, (0, .68, .2), soft=.016).paint(ell(.12, .16, .2), C, (0, .36, .17), soft=.014)
    p.paint(ell(.05, .19, .08), '#ffb3cf', (.2, 1.27, .055), (0, 0, -16), mir=True, soft=.012).paint(ell(.045, .028, .2), '#ff9dbb', (.21, .665, .3), mir=True, soft=.03)
    n = Part(k=0, vox=.012).add(ell(.03, .022, .02), '#e0568c', (0, .715, .305), bone=2, m=.3)
    g = Part(k=.03).add(ell(.08, .075, .08), W, (.305, .345, .06), bone=3, bone2=4, mir=True, k=0)
    s = Part(k=.04).add(ell(.1, .08, .16), D, (.115, .08, .05), bone=5, bone2=6, mir=True, k=0, m=.2, top=('#a58af5', .03, .16)).add(cyl(.075, .05, .02), W, (.11, .155, 0), bone=5, bone2=6, mir=True, k=.02)
    mo = Part(k=0, vox=.012).add(moon(.075, .045, .066, .02), '#ffe27a', (0, .985, .255), (-28, 0, 0), bone=2, m=.65)
    sc = Part(k=.04, vox=.018).add(torus(.18, .045, .9), A, (0, .53, 0), (6, 0, 0), bone=1, m=.1).add(cap((.03, .5, .19), (.1, .4, .23), .035, .05), A, bone=1, k=.03).add(cap((-.03, .5, .19), (-.1, .4, .23), .035, .05), A, bone=1, k=.03).add(sphere(.04), '#ffe27a', (0, .505, .215), bone=1, k=0, m=.6)
    return [p, n, g, s, mo, sc] + face('#c76bf0', '#5b2fa8', y=.8, z=.25)

@model(.031, 12, HB, 0)
def boro():
    O, D, C, H, R = '#f0a53a', '#b8692a', '#ffe7b8', '#4fd0c0', '#8d95b5'
    p = Part(k=.07, soft=.13)
    p.add(ell(.37, .3, .325), O, (0, .8, 0), bone=2, top=('#ffc862', .75, 1.1)).add(ell(.13, .1, .1), O, (.27, .69, .1), bone=2, mir=True, k=.08)
    p.add(ell(.26, .235, .23), O, (0, .38, 0), bone=1, k=.05)
    p.add(cap((.21, .48, 0), (.35, .35, .05), .078, .1), O, bone=3, bone2=4, mir=True, k=.05)
    p.add(cap((0, .32, -.2), (0, .3, -.36), .09, .06), O, bone=11, k=.05)
    p.paint(ell(.27, .17, .3), C, (0, .68, .2), soft=.016).paint(ell(.18, .18, .2), C, (0, .36, .2), soft=.014).paint(ell(.05, .03, .2), '#ff9166', (.255, .665, .3), mir=True, soft=.03)
    h = Part(k=.05).add(cap((.22, .98, 0), (.36, 1.08, .0), .085, .062), H, bone=9, bone2=10, mir=True, k=0, m=.25).add(cap((.36, 1.08, 0), (.4, 1.26, .04), .062, .022), '#a5f0df', bone=9, bone2=10, mir=True, k=.05, m=.25)
    g = Part(k=.04).add(lump(ell(.125, .115, .12), 14, .008), R, (.375, .31, .06), bone=3, bone2=4, mir=True, k=0, top=('#b9c0da', .24, .4))
    s = Part(k=.04).add(ell(.125, .085, .16), D, (.145, .085, .045), bone=5, bone2=6, mir=True, k=0, m=.15, top=('#d98a42', .03, .16))
    b = Part(k=.02, vox=.026)
    for a in ((0, .55, -.24, .11), (0, .36, -.25, .1), (.14, .45, -.21, .085), (-.14, .45, -.21, .085)): b.add(lump(ell(a[3], a[3], .07), 13, .008), R, a[:3], bone=1, k=.01)
    b.add(lump(ell(.15, .1, .09), 12, .01), R, (0, 1.04, -.18), (-40, 0, 0), bone=2, k=0)
    e = Part(k=0, vox=.015).add(star(.085, .52, .025, .03), '#7ff3e0', (0, .5, .235), (-10, 0, 0), bone=1, m=.62)
    return [p, h, g, s, b, e] + face('#4bbf6b', '#22653f', x=.14, z=.275, s=.95)

@model(.029, 12, HB, 0)
def lumi():
    P, D, C, Y = '#ff7d9c', '#d64a7e', '#fff1e2', '#ffd84d'
    p = Part(k=.07, soft=.13)
    p.add(ell(.315, .31, .295), P, (0, .8, 0), bone=2, top=('#ffa7a0', .75, 1.12))
    p.add(cap((0, 1.05, -.02), (.02, 1.26, -.12), .1, .045), P, bone=2, k=.07).add(cap((.07, 1.04, -.04), (.15, 1.2, -.12), .075, .03), P, bone=2, k=.05).add(cap((-.07, 1.04, -.04), (-.13, 1.18, -.12), .07, .03), P, bone=2, k=.05)
    p.add(ell(.17, .21, .16), P, (0, .37, 0), bone=1, k=.05).add(cap((.14, .47, 0), (.26, .38, .05), .048, .055), P, bone=3, bone2=4, mir=True, k=.05)
    p.paint(ell(.235, .185, .3), C, (0, .705, .2), soft=.016).paint(ell(.115, .16, .2), C, (0, .36, .17), soft=.014).paint(ell(.045, .028, .2), '#ff8f7a', (.21, .665, .3), mir=True, soft=.03)
    p.paint(sphere(.075), Y, (.02, 1.28, -.12), soft=.03)
    w = Part(k=.03, vox=.022).add(ell(.23, .115, .028), Y, (.27, .56, -.24), (0, 25, 34), bone=9, bone2=10, mir=True, k=0, m=.3).add(ell(.15, .085, .026), '#ff9f43', (.22, .36, -.23), (0, 25, -22), bone=9, bone2=10, mir=True, k=.03, m=.3)
    w.paint(ell(.12, .055, .1), '#fff6c2', (.31, .59, -.24), (0, 25, 34), mir=True, soft=.015)
    f = Part(k=0, vox=.014)
    for sx in (1, -1): f.add(cap((sx*.12, 1.05, .06), (sx*.22, 1.3, .1), .014, .012), D, bone=2, k=.01).add(sphere(.045), Y, (sx*.23, 1.33, .105), bone=2, k=.01, m=.7)
    g = Part(k=.03).add(ell(.075, .072, .075), C, (.285, .355, .06), bone=3, bone2=4, mir=True, k=0)
    s = Part(k=.04).add(ell(.09, .078, .145), D, (.11, .08, .045), bone=5, bone2=6, mir=True, k=0, m=.25, top=('#ff6fa0', .03, .16)).add(torus(.07, .028), Y, (.11, .16, 0), bone=5, bone2=6, mir=True, k=.01)
    sc = Part(k=.03, vox=.018).add(torus(.17, .04, .9), '#5fd6e8', (0, .53, 0), (6, 0, 0), bone=1).add(star(.06, .52, .02, .025), Y, (0, .5, .2), bone=1, k=0, m=.62)
    return [p, w, f, g, s, sc] + face('#ff8a3d', '#8e2f55', y=.8, z=.245)

# ---------- Gegner ---------- Knochen: 0 root 1 body 2 L 3 R 4 eyes 5 extra
EB = lambda y=.35, x=.3: [('root',-1,(0,0,0)),('body',0,(0,y*.5,0)),('L',1,(x,y,0)),('R',1,(-x,y,0)),('eyes',1,(0,y+.1,.3)),('ex',1,(0,y+.3,0))]
def evil(y, z, x=.13, s=1., col='#fff2a8', bone=4, tilt=18):
    e = Part(k=0, vox=.017*max(1, s*.8)).add(ell(.085*s, .1*s, .04*s), col, (x, y, z), (0, 18, 0), bone=bone, mir=True, m=.72)
    e.sub(box(.2*s, .1*s, .2*s, .01), (x, y+.15*s, z), (0, 0, tilt), mir=True).paint(ell(.028*s, .055*s, .2*s), '#3a1244', (x*.86, y-.02*s, z+.03*s), mir=True, soft=.008)
    return e

@model(.038, 6, EB(), 0)
def hopsa():
    p = Part(k=.08, soft=.15).add(ell(.4, .34, .37), '#6a46b8', (0, .4, 0), bone=1, top=('#9b6fe8', .35, .75)).add(cap((.16, .66, 0), (.3, .9, -.02), .075, .02), '#c48bff', bone=5, mir=True, k=.06)
    p.paint(ell(.25, .14, .3), '#8f66da', (0, .2, .22), soft=.05)
    f = Part(k=.02).add(ell(.13, .07, .18), '#3d2675', (.17, .07, .05), bone=2, bone2=3, mir=True, k=0)
    t = Part(k=0, vox=.018).add(ell(.13, .035, .03), '#2b0f3d', (0, .32, .35), bone=1).add(cap((.05, .335, .37), (.05, .29, .385), .025, .008), WHITE, bone=1, mir=True, k=0, m=.3)
    return [p, f, t, evil(.5, .34)]
@model(.036, 6, EB(.3, .28), None)
def flatter():
    p = Part(k=.06, soft=.12).add(sphere(.3), '#ef4f86', (0, .32, 0), bone=1, top=('#ff8fae', .3, .6)).add(cap((.13, .55, 0), (.2, .74, 0), .07, .015), '#ef4f86', bone=1, mir=True, k=.05).add(cap((0, .1, -.05), (0, -.08, -.14), .06, .015), '#b52d68', bone=5, k=.06)
    p.paint(ell(.17, .13, .3), '#ffc2cf', (0, .2, .18), soft=.03)
    w = Part(k=.05, vox=.026).add(ell(.26, .13, .024), '#8d2f7d', (.44, .42, -.05), (0, 0, 24), bone=2, bone2=3, mir=True, k=0, top=('#d65aa8', .3, .6)).add(ell(.13, .09, .022), '#8d2f7d', (.38, .28, -.05), (0, 0, -30), bone=2, bone2=3, mir=True, k=.05)
    return [p, w, evil(.38, .265, .11, .9)]
@model(.038, 6, EB(), 0)
def dornling():
    p = Part(k=.05, soft=.12).add(sphere(.31), '#3a4a7d', (0, .33, 0), bone=1, top=('#5f7cc4', .2, .6))
    d = Part(k=0, vox=.028)
    g = (1 + 5 ** .5) / 2
    for v in [(0,1,g),(0,1,-g),(0,-1,-g),(1,g,0),(-1,g,0),(g,0,1),(g,0,-1),(-g,0,1),(-g,0,-1),(1,1,-1),(-1,1,-1),(0,g,.4),(1.2,1.2,1),(-1.2,1.2,1)]:
        v = np.array(v, float); v /= np.linalg.norm(v)
        if v[2] > .8 and v[1] > .2: continue
        d.add(cap(v*.27+np.array([0,.33,0]), v*.52+np.array([0,.33,0]), .072, .012), '#ff7a59', bone=1, k=0, m=.2)
    return [p, d, evil(.37, .27, .115, .95)]
@model(.042, 6, EB(.35, .24), 0)
def rollo():
    p = Part(k=.07, soft=.14).add(ell(.36, .33, .42), '#c2503a', (0, .4, -.04), bone=1, top=('#e8794f', .3, .75)).add(ell(.24, .19, .16), '#ffd9a8', (0, .3, .32), bone=1, k=.06)
    p.paint(ell(.05, .06, .2), '#5a1f22', (.08, .33, .48), mir=True, soft=.01)
    s = Part(k=.0, vox=.034); 
    for i in range(3): s.add(torus(.3 - abs(i-1)*.04, .05), '#8b2f31', (0, .4, -.24 + i*.17), (90, 0, 0), bone=1, k=.02)
    h = Part(k=.03, vox=.026).add(cap((.24, .6, .16), (.42, .72, .3), .08, .05), '#fff0d0', bone=1, mir=True, k=0, m=.2).add(cap((.42, .72, .3), (.42, .9, .42), .05, .012), '#fff0d0', bone=1, mir=True, k=.03, m=.2)
    f = Part(k=0).add(ell(.11, .09, .13), '#5a1f22', (.2, .08, .18), bone=2, bone2=3, mir=True).add(ell(.11, .09, .13), '#5a1f22', (.2, .08, -.22), bone=3, bone2=2, mir=True)
    return [p, s, h, f, evil(.57, .3, .13, .95)]
@model(.042, 6, EB(.35, .3), 0)
def spucker():
    p = Part(k=.08, soft=.14).add(ell(.27, .29, .27), '#3fae5c', (0, .58, 0), bone=1, top=('#8be36b', .5, .85)).add(cap((0, .62, .1), (0, .64, .42), .13, .16), '#3fae5c', bone=5, k=.08).add(cap((0, 0, 0), (0, .4, 0), .1, .08), '#2b7f4a', bone=0, k=.05)
    p.sub(cap((0, .64, .42), (0, .65, .7), .1, .13)).paint(torus(.16, .05), '#ffd34d', (0, .645, .5), (90, 0, 0), soft=.02)
    l = Part(k=.03, vox=.03).add(ell(.24, .05, .12), '#2f9a56', (.24, .08, 0), (0, 0, 16), bone=2, bone2=3, mir=True, k=0).add(ell(.12, .05, .24), '#2f9a56', (0, .08, .22), (-16, 0, 0), k=.03).add(ell(.12, .05, .24), '#2f9a56', (0, .08, -.22), (16, 0, 0), k=.03)
    c = Part(k=.03).add(ell(.09, .15, .05), '#ff6f9d', (0, .92, -.02), k=0, bone=1).add(ell(.08, .13, .05), '#ff6f9d', (.12, .88, -.02), (0, 0, -35), bone=1, mir=True, k=.03)
    return [p, l, c, evil(.77, .19, .12, .85)]
@model(.042, 6, EB(.3, .36), 0)
def zwick():
    p = Part(k=.06, soft=.12).add(ell(.4, .23, .29), '#ff6a3d', (0, .32, 0), bone=1, top=('#ffa04f', .3, .55)).add(cap((.14, .45, .1), (.17, .64, .14), .035, .03), '#ff6a3d', bone=1, mir=True, k=.04)
    p.paint(ell(.28, .1, .3), '#ffe3b8', (0, .2, .16), soft=.02)
    c = Part(k=.05).add(cap((.34, .32, .12), (.5, .38, .24), .055, .05), '#e04a2c', bone=2, bone2=3, mir=True, k=0).add(ell(.15, .19, .1), '#ff6a3d', (.54, .52, .27), (0, 0, -14), bone=2, bone2=3, mir=True, k=.05)
    c.sub(box(.035, .16, .2, .02), (.56, .67, .27), (0, 0, -10), mir=True)
    f = Part(k=0, vox=.03)
    for i in range(3): f.add(cap((.28, .24, -.16+i*.13), (.42, .02, -.22+i*.16), .042, .02), '#c23c24', bone=0, mir=True)
    e = Part(k=0, vox=.017).add(sphere(.085), WHITE, (.17, .68, .15), bone=4, mir=True, m=.4).paint(ell(.035, .05, .2), INK, (.16, .68, .22), mir=True, soft=.008)
    return [p, c, f, e]
@model(.038, 6, EB(.35, .3), 0)
def glutling():
    p = Part(k=.09, soft=.16).add(ell(.28, .27, .27), '#ff5a1f', (0, .3, 0), bone=1, m=.62, top=('#ffd23d', .15, .95)).add(cap((0, .45, 0), (.03, .95, -.05), .17, .015), '#ffb52e', bone=5, k=.1, m=.7, top=('#fff0a0', .5, .95)).add(cap((.15, .42, 0), (.27, .7, -.02), .1, .012), '#ff8a26', bone=5, mir=True, k=.08, m=.66)
    p.paint(ell(.17, .13, .3), '#ffe27a', (0, .2, .2), soft=.06, m=.75)
    return [p, evil(.36, .24, .11, .95, '#fff8d8')]
@model(.038, 6, EB(.35, .3), 0)
def frosti():
    p = Part(k=.05, soft=.12).add(ell(.34, .3, .33), '#e9f7ff', (0, .33, 0), bone=1, top=('#ffffff', .3, .6)).paint(ell(.22, .15, .3), '#bfe2f7', (0, .26, .2), soft=.03)
    d = Part(k=0, vox=.026)
    for a, b, l in ((0, 0, .4), (35, 0, .34), (-35, 0, .34), (0, -38, .36), (28, -40, .3), (-28, -40, .3)): 
        v = rot(b, 0, a) @ np.array([0, 1, 0]); d.add(cap(v*.2+np.array([0,.33,-.03]), v*(.3+l)+np.array([0,.33,-.03]), .1, .012), '#57c3f0', bone=5, k=0, m=.45, top=('#d8f7ff', .55, .95))
    f = Part(k=0).add(ell(.11, .07, .14), '#6fa9d8', (.15, .06, .08), bone=2, bone2=3, mir=True)
    n = Part(k=0, vox=.016).add(cap((0, .33, .3), (0, .32, .47), .045, .012), '#ff9a3d', bone=1)
    return [p, d, f, n, evil(.44, .28, .125, .9, '#c9f4ff')]

# ---------- Bosse (Masse in Metern, gross) ----------
@model(.075, 6, EB(1.3, 1.0), 0)
def brummbart():
    p = Part(k=.25, soft=.4).add(ell(1.25, 1.1, 1.12), '#5a3aa8', (0, 1.25, 0), bone=1, top=('#8f63e6', 1, 2.3)).add(cap((.55, 2.0, 0), (1.05, 2.75, -.1), .26, .06), '#e8d6ff', bone=1, mir=True, k=.12, m=.2)
    p.paint(ell(.8, .5, 1), '#8a63d8', (0, .75, .6), soft=.12)
    f = Part(k=0).add(ell(.42, .22, .58), '#33205f', (.55, .22, .2), bone=0, mir=True)
    a = Part(k=.1).add(cap((1.05, 1.3, .1), (1.45, .8, .35), .2, .3), '#5a3aa8', bone=2, bone2=3, mir=True, k=0, top=('#8f63e6', .6, 1.6))
    b = Part(k=.12, vox=.06)
    for i in range(3): b.add(ell(.34-.05*i, .2, .16), '#ff9a3d', (.24+.3*i, .98-.03*i+.1*(i==2), 1.03-.16*i), (0, 28*i, 14*i-10), bone=1, mir=True, k=.1)
    n = Part(k=0, vox=.05).add(sphere(.17), '#ff5a7e', (0, 1.22, 1.14), bone=1, m=.35)
    c = Part(k=.05, vox=.055).add(cyl(.52, .16, .05, .58), '#ffc52e', (0, 2.42, 0), bone=5, k=0, m=.45)
    for i in range(5): c.add(cap((np.sin(i*1.2566)*.5, 2.5, np.cos(i*1.2566)*.5), (np.sin(i*1.2566)*.62, 2.95, np.cos(i*1.2566)*.62), .13, .06), '#ffc52e', bone=5, k=.05, m=.45)
    c.paint(sphere(.12), '#ff3d6e', (0, 2.43, .56), soft=.02, m=.7).sub(cyl(.42, .3, .02), (0, 2.75, 0))
    return [p, f, a, b, n, c, evil(1.62, .93, .4, 3.0)]
@model(.075, 6, EB(1.3, .85), 0)
def spora():
    p = Part(k=.2, soft=.3).add(ell(.85, 1.0, .8), '#ffe9cf', (0, 1.0, 0), bone=1, top=('#fff6e6', .5, 1.6)).add(cap((.7, 1.1, .1), (1.2, 1.0, .45), .15, .2), '#ffe9cf', bone=2, bone2=3, mir=True, k=.12)
    p.paint(ell(.12, .08, .5), '#ff9db0', (.5, 1.0, .7), mir=True, soft=.06)
    h = Part(k=.12).add(ell(1.65, .85, 1.6), '#d13a8c', (0, 2.05, 0), bone=5, k=0, top=('#ff77b0', 1.9, 2.9), m=.2).sub(ell(1.5, .5, 1.45), (0, 1.55, 0))
    for a, y, r in ((0, .62, .27), (72, .62, .22), (144, .6, .28), (216, .62, .22), (288, .62, .26), (36, .3, .2), (108, .3, .22), (180, .3, .2), (252, .3, .2), (324, .3, .22)):
        a = np.radians(a); R = np.sqrt(max(0, 1-(y/.85)**2)); h.paint(sphere(r), '#fff4c9', (np.sin(a)*1.65*R, 2.05+y, np.cos(a)*1.6*R), soft=.03, m=.6)
    h.paint(sphere(.3), '#fff4c9', (0, 2.9, 0), soft=.03, m=.6)
    c = Part(k=.05, vox=.05).add(torus(.45, .1), '#ffc52e', (0, 2.88, 0), bone=5, k=0, m=.45)
    for i in range(5): c.add(cap((np.sin(i*1.2566)*.45, 2.9, np.cos(i*1.2566)*.45), (np.sin(i*1.2566)*.55, 3.3, np.cos(i*1.2566)*.55), .1, .04), '#ffc52e', bone=5, k=.05, m=.45)
    s = Part(k=.05).add(torus(.8, .16, .7), '#7a3fb0', (0, .2, 0), bone=0, k=0).add(torus(.62, .13, .7), '#9a5fd0', (0, .42, 0), bone=0, k=.05)
    m = Part(k=0, vox=.04).add(ell(.16, .1, .06), '#a3214f', (0, .92, .8), bone=1, m=.3)
    return [p, h, c, s, m, evil(1.25, .72, .27, 2.0, '#d8ff9a')]
@model(.08, 6, EB(1.1, 1.2), 0)
def kaeptn():
    p = Part(k=.2, soft=.35).add(ell(1.45, .82, 1.05), '#ff5533', (0, 1.1, 0), bone=1, top=('#ff9347', 1, 1.95)).paint(ell(1.0, .4, 1), '#ffe0b0', (0, .65, .6), soft=.06)
    p.add(cap((.45, 1.7, .4), (.5, 2.3, .5), .1, .09), '#ff5533', bone=1, mir=True, k=.1)
    for x, z in ((.9, -.3), (-.8, -.35), (.3, -.75), (-.35, -.7)): p.add(cap((x, 1.6, z), (x*1.15, 1.98, z*1.2), .17, .03), '#ffd9a0', bone=1, k=.08)
    c = Part(k=.15).add(cap((1.2, 1.1, .4), (1.8, 1.25, .8), .2, .18), '#d63c26', bone=2, bone2=3, mir=True, k=0).add(ell(.55, .72, .38), '#ff5533', (2.0, 1.75, .95), (0, 0, -14), bone=2, bone2=3, mir=True, k=.15, top=('#ff9347', 1.4, 2.5))
    c.sub(box(.12, .6, .8, .08), (2.08, 2.35, .95), (0, 0, -10), mir=True)
    f = Part(k=0)
    for i in range(3): f.add(cap((1.0, .9, -.55+i*.42), (1.55, .06, -.75+i*.55), .15, .07), '#b8321f', bone=0, mir=True)
    h = Part(k=.08, vox=.06).add(ell(.85, .3, .5), '#22305f', (0, 1.98, -.02), bone=5, k=0).add(ell(.55, .42, .4), '#22305f', (0, 2.15, -.05), bone=5, k=.1).add(torus(.62, .06, 1), '#ffc52e', (0, 1.98, -.02), bone=5, k=.02, m=.4).add(star(.24, .5, .05, .05), WHITE, (0, 2.28, .36), (-12, 0, 0), bone=5, k=0, m=.55)
    e = Part(k=0, vox=.045).add(sphere(.27), WHITE, (.5, 2.4, .52), bone=4, mir=True, m=.4).paint(ell(.1, .15, .5), INK, (.46, 2.38, .75), mir=True, soft=.02).sub(box(.4, .2, .4, .02), (.5, 2.72, .55), (0, 0, 16), mir=True)
    return [p, c, f, h, e]
@model(.085, 6, EB(1.5, 1.1), 0)
def frorr():
    I, D = '#8fd3f5', '#4a8fd0'
    p = Part(k=.12, soft=.35).add(lump(box(1.05, .8, .8, .3), 2.2, .05), I, (0, 1.75, 0), bone=1, top=('#eafaff', 1.4, 2.5), m=.35).add(lump(box(.65, .4, .5, .2), 3, .04), D, (0, .85, 0), bone=1, k=.12, m=.3)
    h = Part(k=.1).add(lump(box(.62, .52, .55, .24), 3, .04), I, (0, 2.75, .2), bone=4, k=0, top=('#ffffff', 2.6, 3.2), m=.35).add(box(.62, .3, .3, .14), '#f4fcff', (0, 2.38, .5), bone=4, k=.1)
    a = Part(k=.12).add(cap((1.15, 2.1, 0), (1.65, 1.5, .1), .3, .27), D, bone=2, bone2=3, mir=True, k=0, m=.3).add(lump(box(.46, .5, .46, .2), 3, .05), I, (1.8, .95, .2), bone=2, bone2=3, mir=True, k=.12, m=.35, top=('#eafaff', .8, 1.5))
    f = Part(k=0).add(lump(box(.36, .34, .45, .16), 3, .04), D, (.5, .34, .1), bone=0, mir=True, m=.3)
    c = Crystals()
    for x, y, z, r, a_ in ((0, 3.1, 0, .2, 0), (.35, 3.0, 0, .16, -22), (-.35, 3.0, 0, .16, 22)): c.gem(r, .9, 5, '#6fe3ff', (x, y, z), (0, 0, a_), bone=4, m=.62)
    for x, z in ((.8, -.3), (-.8, -.3), (.35, -.6), (-.35, -.6)): c.gem(.22, 1.1, 5, '#6fe3ff', (x, 2.4, z), (-30, 0, -x*25), bone=5, m=.58)
    return [p, h, a, f, c, evil(2.8, .73, .24, 1.9, '#ffe27a')]
@model(.085, 6, EB(1.5, .9), 0)
def magmaul():
    p = Part(k=.2, soft=.4).add(cap((0, -1.2, -.3), (0, 1.2, -.2), .85, .75), '#4a2430', bone=0, k=.2, top=('#7a3038', 0, 1.4)).add(lump(ell(1.0, .85, 1.05), 2.4, .05), '#5a2a34', (0, 1.95, .15), bone=1, k=.3, top=('#a8443a', 1.6, 2.7)).add(ell(.72, .4, .7), '#5a2a34', (0, 1.7, .85), bone=1, k=.2)
    p.sub(ell(.62, .14, .8), (0, 1.62, 1.15))
    for i in range(4): p.paint(torus(.86 - i*.02, .055), '#ff9a2e', (0, -.6 + i*.5, -.27 + i*.02), soft=.05, m=.85)
    p.paint(ell(.5, .1, .8), '#ffcf3d', (0, 1.6, 1.1), soft=.05, m=.9)
    j = Part(k=.05, vox=.06).add(ell(.66, .2, .62), '#4a2430', (0, 1.4, .95), bone=5, k=0)
    for i in range(5): j.add(cap((-.44+.22*i, 1.5, 1.42-abs(i-2)*.13), (-.44+.22*i, 1.74, 1.46-abs(i-2)*.13), .075, .015), '#fff0d0', bone=5, k=0, m=.3)
    h = Part(k=.05, vox=.07).add(cap((.6, 2.5, 0), (1.15, 3.1, -.35), .24, .05), '#ffb347', bone=1, mir=True, k=0, m=.5)
    for i in range(3): h.add(cap((0, 2.7-.25*i, -.3-.4*i), (0, 3.25-.3*i, -.6-.45*i), .2, .03), '#ff7a2e', bone=1, k=.03, m=.65)
    return [p, j, h, evil(2.3, .98, .42, 2.5, '#fff27a')]
@model(.075, 6, EB(1.8, 1.4), None)
def nox():
    p = Crystals().gem(1.0, 2.6, 7, '#2a1c5e', (0, 1.75, 0), bone=1, m=.5, top=('#7a3fd0', 1.6, 3.3)).gem(1.0, 1.9, 7, '#2a1c5e', (0, 1.65, 0), (180, 0, 0), bone=1, m=.5, top=('#140d38', 1.6, .2))
    s = Crystals()
    for i in range(6): a = i*np.pi/3; s.gem(.2, 1.0, 4, '#ff5fd0', (np.sin(a)*1.7, 1.9, np.cos(a)*1.7), (0, np.degrees(a), 0), bone=5, m=.7)
    h = Part(k=.1).add(ell(.36, .3, .26), '#4a2f9a', (1.75, 1.3, .7), bone=2, bone2=3, mir=True, k=0, top=('#8a5fe0', 1.1, 1.6))
    for i in range(3): h.add(cap((1.6+.15*i, 1.2, .85), (1.55+.2*i, .95, 1.1), .1, .035), '#4a2f9a', bone=2, bone2=3, mir=True, k=.06)
    m = Part(k=.0, vox=.045).add(ell(.42, .09, .05), '#ff5fd0', (0, 1.5, 1.0), bone=4, m=.85)
    return [p, s, h, m, evil(2.0, 1.0, .33, 2.7, '#ff9ae8', tilt=24)]
