"""Die zwoelf Kolosse von WUCHTKRONE. Alle teilen ein Skelett (B), blicken nach +Z und stehen auf y = 0."""
import numpy as np
from sdf import *
M = {}
def model(vox, floor=0):
    def w(fn): M[fn.__name__] = (fn, vox, len(B), B, floor); return fn
    return w
B = [('root',-1,(0,0,0)),('hips',0,(0,.60,0)),('chest',1,(0,.98,0)),('head',2,(0,1.32,.05)),
 ('armL',2,(.40,1.17,0)),('foreL',4,(.63,.93,.06)),('handL',5,(.71,.71,.2)),('armR',2,(-.40,1.17,0)),('foreR',7,(-.63,.93,.06)),('handR',8,(-.71,.71,.2)),
 ('legL',1,(.24,.50,0)),('footL',10,(.29,.17,.02)),('legR',1,(-.24,.50,0)),('footR',12,(-.29,.17,.02)),
 ('jaw',3,(0,1.40,.16)),('lids',3,(0,1.58,.30)),('earL',3,(.2,1.72,.04)),('earR',3,(-.2,1.72,.04)),('tail',1,(0,.56,-.34)),('belly',1,(0,.76,.1))]
ID = {b[0]: i for i, b in enumerate(B)}
HIP, CH, HD, AL, FL, HL, AR, FR, HR, LL, UL, LR, UR, JAW, LID, EL, ER, TL, BL = [ID[n] for n in ('hips','chest','head','armL','foreL','handL','armR','foreR','handR','legL','footL','legR','footR','jaw','lids','earL','earR','tail','belly')]
INK, WHITE = '#0d0b12', '#ffffff'

def leib(col, bauch=None, m='fell', b=(.49,.43,.45), c=(.42,.33,.34), arm=.155, bein=.215, pfote=None, k=.11, top=None, pec=.1, hand=1, zehen=True, pm=None, finger=4, kralle='#3a3038'):
    """massiger Ringerkoerper; liefert den Koerperteil und die Krallen"""
    p = Part(k=k, soft=.17, m=m); pf = pfote or col; pm = pm or m; t = dict(top=top) if top else {}
    r = p.rumpf = Part(k=k, soft=.17, m=m); r.add(ell(*b), col, (0,.77,.06), bone=BL).add(ell(b[0]*.86,.30,b[2]*.84), col, (0,.56,-.03), bone=HIP).add(ell(*c), col, (0,1.08,-.01), bone=CH).add(ell(.21,.2,.24), col, (.2,.5,-.13), bone=HIP, mir=True).add(cap((.24,.50,.0),(.285,.22,.02),bein,bein*.82), col, bone=LL, bone2=LR, mir=True); p.bz = b[2]
    p.add(ell(*b), col, (0,.77,.06), bone=BL, **t).add(ell(b[0]*.86,.30,b[2]*.84), col, (0,.56,-.03), bone=HIP)
    p.add(ell(*c), col, (0,1.08,-.01), bone=CH, **t).add(ell(.2,.14,.13), col, (.17,1.12,.21), (12,18,-8), bone=CH, mir=True, k=pec, **t)
    p.add(cap((0,1.16,-.01),(0,1.36,.05),.25,.2), col, bone=CH, **t)
    p.add(ell(.21,.19,.2), col, (.395,1.17,-.01), bone=AL, bone2=AR, mir=True, **t).add(cap((.42,1.13,0),(.62,.93,.05),arm*1.12,arm), col, bone=AL, bone2=AR, mir=True, **t)
    p.add(cap((.62,.93,.05),(.70,.74,.18),arm*1.02,arm*.86), col, bone=FL, bone2=FR, mir=True)
    p.add(ell(.21,.2,.24), col, (.2,.5,-.13), bone=HIP, mir=True)
    p.add(cap((.24,.50,.0),(.285,.22,.02),bein,bein*.82), col, bone=LL, bone2=LR, mir=True)
    p.add(ell(.17,.115,.235), pf, (.295,.115,.085), (0,10,0), bone=UL, bone2=UR, mir=True, k=.07, m=pm)
    h = hand; p.add(ell(.125*h,.105*h,.135*h), pf, (.715,.655,.245), (25,0,8), bone=HL, bone2=HR, mir=True, k=.05, m=pm)
    kr = Part(k=0, vox=.0085, m='horn', soft=.05, mott=.03)
    for i in range(finger):
        a = (i-(finger-1)/2); x = .72 + a*.062*h
        p.add(cap((x,.63,.32),(x+a*.01,.565,.385),.046*h,.041*h), pf, bone=HL, bone2=HR, mir=True, k=.022, m=pm)
        if kralle: kr.add(cap((x+a*.012,.558,.405),(x+a*.014,.515,.43),.02,.006), kralle, bone=HL, bone2=HR, mir=True)
    p.add(cap((.60,.68,.26),(.575,.635,.335),.05*h,.043*h), pf, bone=HL, bone2=HR, mir=True, k=.03, m=pm)
    if zehen:
        for i in range(4):
            a = i-1.5; x = .315 + a*.075
            p.add(ell(.05,.055,.075), pf, (x,.065,.285-abs(a)*.02), bone=UL, bone2=UR, mir=True, k=.02, m=pm)
            if kralle: kr.add(cap((x,.06,.345-abs(a)*.02),(x+a*.004,.032,.395-abs(a)*.02),.02,.006), kralle, bone=UL, bone2=UR, mir=True)
    if bauch: p.paint(ell(b[0]*.74,.4,.4), bauch, (0,.82,b[2]*.72), soft=.15)
    p.paint(ell(.028,.034,.05), '#241a1a', (0,.80,b[2]+.055), soft=.03, a=.7)
    return p, ([kr] if kralle and kr.pr else [])

def auf(p, x, y, z0=1.2):
    """Tiefe der Oberflaeche von vorn gesehen"""
    z = z0
    for _ in range(60): z -= max(float(p.d(np.array([[x, y, z]]))[0]), -.02) * .8
    return z

def augen(p, iris, y=1.60, x=.125, r=.074, lid='#5a3a24', sp='#120c0a', dreh=14, schlitz=False, weiss='#f7f3ea', lidm='haut', zu=.34, tief=.16, hoehle=None, zorn=14):
    """Augaepfel mit Iris, Lichtpunkt und drehbaren Lidern; das Fell weicht rundherum zurueck"""
    z = auf(p, x, y) - r*tief - r*.12; p.paint(sphere(r*1.42), hoehle or lid, (x,y,z), mir=True, m=lidm, soft=.05)
    e = Part(k=0, vox=.0065, m='auge', mott=0); e.add(sphere(r), weiss, (x,y,z), bone=HD, mir=True)
    sx = np.sin(np.radians(dreh)); d = np.array([sx, -.02, np.cos(np.radians(dreh))]); c = np.array([x,y,z]) + d*r
    e.paint(sphere(r*.86), '#1a1008', c, mir=True, soft=.004).paint(sphere(r*.78), iris, c, mir=True, soft=.004).paint(sphere(r*.56), tuple(np.clip(hexc(iris)*1.45+.08,0,1)), c-np.array([0,r*.2,0]), mir=True, soft=.02)
    e.paint(ell(r*.16, r*.62, r) if schlitz else sphere(r*.42), sp, c, mir=True, soft=.004)
    e.paint(sphere(r*.17), WHITE, c+np.array([r*.24,r*.26,0]), mir=False, m='neon', soft=.004).paint(sphere(r*.17), WHITE, np.array([-x,y,z])+np.array([-sx,-.02,d[2]])*r+np.array([r*.24,r*.26,0]), m='neon', soft=.004)
    l = Part(k=.004, vox=.0075, m=lidm); l.add(sphere(r*1.17), lid, (x,y,z), bone=LID, mir=True, k=0)
    # Lid: Kugelschale, Oeffnung nach vorn
    l.sub(sphere(r*1.05), (x,y,z), mir=True, k=.003).sub(box(.2,.3,.3,.002), (x+.0,y-.3+r*zu,z), (0,0,zorn), k=.006)
    l.pr = [l.pr[0], l.pr[1]]; c0 = l.cut; l.cut = [c0[0], c0[1], (lambda q: c0[2][0](np.abs(q)*np.array([1,0,0]) + q*np.array([0,1,1])), .006)]
    for q in (e, l): q.dreh = (0, y, z)
    return [e, l]

def mund(p, col='#5c1622', y=1.42, b=.09, h=.03, zunge='#d9606a', zahn=None, rand='#2a1614', zx=.62):
    z = auf(p, 0, y); p.paint(ell(b*1.25,h*2.2,.12), rand, (0,y,z), m='haut', soft=.05)
    m = Part(k=.01, vox=.007, m='nass', mott=0).add(ell(b,h,.035), col, (0,y,z+.004), bone=JAW, k=0).paint(ell(b*.6,h*.6,.1), zunge, (0,y-h*.6,z+.03), soft=.01); r = [m]
    if zahn:
        t = Part(k=0, vox=.0055, m='horn', mott=0); zz = auf(p, b*zx, y+h)
        t.add(cap((b*zx,y+h*1.2,zz+.012),(b*zx*.97,y+h-zahn,zz+.03),.017,.005), '#fff6e0', bone=HD, mir=True); r.append(t)
    return r

def nase(p, col, y, s=1, m='nass'):
    z = auf(p, 0, y) - .004; p.paint(sphere(.075*s), None, (0,y,z), m='haut', soft=.04)
    return Part(k=.02, vox=.0065, m=m, mott=0).add(ell(.062*s,.042*s,.042*s), col, (0,y,z), bone=HD).add(ell(.03*s,.035*s,.03*s), col, (0,y-.03*s,z-.005), bone=HD).sub(sphere(.014*s), (.027*s,y-.012*s,z+.036*s), mir=True, k=.01)

def guertel(p0, y=.585, h=.085, akzent='#ffcf5a', schuerze=True, wappen='kreis', seil=False, art='stoff'):
    """Mawashi: Stoffbahnen schmiegen sich an den Koerper, dazu Schuerze mit Goldrand und Wappen"""
    leib = p0.rumpf; T = '#f2f2f2'; r = []; d0 = leib.d; Z = p0.bz + .025
    def band(y0, hh, off, th, slope=.10):
        def f(p):
            yy = p[..., 1] - y0 + slope * p[..., 2]; d = np.abs(d0(p) - off) - th
            w = .006*np.cos((yy/hh)*9.4); return np.maximum(d + w, np.abs(yy) - hh)
        return f
    g = Part(k=.012, vox=.0105, m='stoff', wie=leib, mott=.02); g.add(band(y, h, .012, .024), T, bone=HIP)
    def front(p):
        d = np.abs(d0(p) - .014) - .02; return np.maximum(np.maximum(d, np.abs(p[..., 0]) - .115 - .1*np.clip(p[...,2]*-1,0,1)), p[..., 1] - y)
    g.add(front, T, bone=HIP, k=.01)
    r.append(g)
    kn = Part(k=.02, vox=.0105, m='stoff', wie=leib, mott=.02).add(ell(.115,.085,.075), T, (0,y+.05,-Z), bone=HIP).add(cap((.03,y+.02,-Z-.01),(.16,y-.10,-Z-.01),.04,.055), T, bone=HIP).add(cap((-.03,y+.02,-Z-.01),(-.16,y-.10,-Z-.01),.04,.055), T, bone=HIP); r.append(kn)
    if schuerze:
        zf = lambda p: p[..., 2] - (Z + .06*(y+.05 - p[..., 1]) - .55*p[..., 0]**2 + .010*np.cos(p[..., 0]*46) * np.clip((y - p[..., 1])*5, 0, 1))
        q = Part(k=0, vox=.009, m='stoff', mott=.02); q.pr.append((lambda p: np.maximum(np.maximum(np.abs(zf(p))*.9 - .011, np.abs(p[..., 0]) - .185), np.abs(p[..., 1] - (y-.135)) - .185), hexc(T), HIP, 0, MAT['stoff'], None))
        au = lambda p, t: np.maximum(np.abs(zf(p) - .010) - t, 0)
        def relief(w, t=.007, o=(0,0)):
            def f(p):
                q = p - np.array([o[0], o[1], 0]); a = w(q); c = np.abs(zf(p) - .012) - t; return np.minimum(np.maximum(a, c), 0) + np.hypot(np.maximum(a, 0), np.maximum(c, 0)) - .0025
            return f
        kreis = lambda R, t: (lambda p: np.abs(np.hypot(p[..., 0], p[..., 1]) - R) - t)
        W = {'kreis': [kreis(.082,.010), kreis(0,.036)], 'stern': [kreis(.095,.007), lambda p: star(.078,.5,.5,.002)(p)], 'mond': [kreis(.095,.007), lambda p: np.maximum(np.hypot(p[..., 0], p[..., 1]) - .066, .056 - np.hypot(p[..., 0]-.030, p[..., 1]-.014))],
             'raute': [lambda p: np.abs(np.abs(p[..., 0]) + np.abs(p[..., 1])*.8 - .10)*.72 - .009, lambda p: (np.abs(p[..., 0]) + np.abs(p[..., 1])*.8 - .045)*.72],
             'welle': [kreis(.095,.007)] + [(lambda p, i=i: np.maximum(np.abs(p[..., 1] - i*.036 - .012*np.sin(p[..., 0]*48)) - .0075, np.hypot(p[..., 0], p[..., 1]) - .08)) for i in (-1, 0, 1)],
             'blatt': [kreis(.095,.007)] + [(lambda p, a=a: np.hypot(p[..., 0]*np.cos(a)+p[..., 1]*np.sin(a), (-p[..., 0]*np.sin(a)+p[..., 1]*np.cos(a)-.042)*.55) - .017) for a in np.arange(5)*2*np.pi/5],
             'blitz': [kreis(.095,.007), lambda p: np.maximum(np.abs(p[..., 0] - .012*np.sign(p[..., 1]) + p[..., 1]*.38) - .018*(1.2-np.abs(p[..., 1])/.075), np.abs(p[..., 1]) - .072)],
             'krone': [lambda p: np.maximum(np.maximum(np.abs(p[..., 0]) - .085, -p[..., 1] - .06), p[..., 1] - .0 - .07*np.abs(np.cos(p[..., 0]*37)))]}[wappen]
        g2 = Part(k=0, vox=.0068, m='gold', mott=.02)
        for w in W: g2.add(relief(w, .006, (0,y-.13)), akzent, bone=HIP)
        for sx in (1,-1): g2.add(relief(lambda p, sx=sx: np.maximum(np.abs(p[..., 0]-sx*.172) - .009, np.abs(p[..., 1]-(y-.13)) - .18), .012), akzent, bone=HIP)
        g2.add(relief(lambda p: np.maximum(np.abs(p[..., 1]-(y-.312)) - .009, np.abs(p[..., 0]) - .175), .012), akzent, bone=HIP); r.append(g2)
        fr = Part(k=0, vox=.009, m='gold', mott=.02)
        for i in range(13):
            x = (i-6)*.029; z = Z + .06*.33 - .55*x*x + .010*np.cos(x*46); fr.add(cap((x,y-.318,z),(x*1.03,y-.372,z+.004),.0115,.014), akzent, bone=HIP)
        r += [q, fr]
    if seil:
        def tau(p):
            yy = y + .125 - .10*p[..., 2]; d = d0(p) - .045; a = np.arctan2(p[..., 0], p[..., 2]); R = .066 + .012*np.cos(a/2)
            u, v = d, p[..., 1] - yy; o = None
            for i in range(3):
                q = a*7 + i*2.0944; x = np.hypot(u - np.cos(q)*R*.48, v - np.sin(q)*R*.48) - R*.56; o = x if o is None else np.minimum(o, x)
            return o*.8
        t = Part(k=0, vox=.0095, m='seil', wie=leib, mott=.04); t.add(tau, '#f4ead2', bone=HIP); r.append(t)
        sh = Part(k=0, vox=.0085, m='matt', mott=0)
        for x in (-.40,-.255,.255,.40):
            z = Z + .03 - .75*x*x
            for j in range(3): sh.add(box(.032,.036,.006,.003), '#fbfbf7', (x+(.018 if j%2 else -.018),y+.035-j*.066,z+.045+j*.004), (0,x*70,(-22 if j%2 else 22)), bone=HIP)
        r.append(sh)
    return r

def ohr_rund(p, col, inn, at, r=.1, m=None, rz=0):
    p.add(ell(r,r,r*.5), col, at, (0,14,rz), bone=EL, bone2=ER, mir=True, k=.05, m=m); p.sub(ell(r*.6,r*.62,r*.4), (at[0]+.012,at[1]+.004,at[2]+r*.42), (0,14,rz), mir=True, k=.02); p.paint(ell(r*.66,r*.68,r*.5), inn, (at[0]+.012,at[1]+.004,at[2]+r*.42), (0,14,rz), mir=True, soft=.02, m='kurz')
def ohr_lang(p, col, inn, a, b, r=.075, flach=.5):
    """langes Ohr von a nach b mit heller Innenseite"""
    a, b = np.array(a, float), np.array(b, float); f = cap(a, b, r*.8, r*.45); m = (a+b)/2; L = np.linalg.norm(b-a)/2; q = b-a; rz = -np.degrees(np.arctan2(q[0], q[1])); rx = np.degrees(np.arctan2(q[2], q[1]))
    p.add(ell(r, L+r*.7, r*flach), col, m, (rx,0,rz), bone=EL, bone2=ER, mir=True, k=.04); p.sub(ell(r*.55, L*.82, r*.35), m+np.array([0,0,r*flach*.95]), (rx,0,rz), mir=True, k=.02); p.paint(ell(r*.6, L*.9, r*.5), inn, m+np.array([0,0,r*flach*.95]), (rx,0,rz), mir=True, soft=.02, m='kurz')
def spitzohr(p, col, inn, at, h=.2, r=.1, rz=-18):
    f = lambda q: np.maximum(ell(r, h, r*.42)(q), -q[..., 1] - h*.35); p.add(f, col, at, (-6,12,rz), bone=EL, bone2=ER, mir=True, k=.045); p.sub(ell(r*.58, h*.66, r*.3), (at[0]+.008,at[1]+h*.1,at[2]+r*.36), (-6,12,rz), mir=True, k=.02); p.paint(ell(r*.66, h*.72, r*.42), inn, (at[0]+.008,at[1]+h*.1,at[2]+r*.36), (-6,12,rz), mir=True, soft=.02, m='kurz')
def schwanz(p, pts, r0, r1, col, ring=None, m=None):
    n = len(pts) - 1
    for i in range(n):
        a, b = r0 + (r1-r0)*i/n, r0 + (r1-r0)*(i+1)/n; p.add(cap(pts[i], pts[i+1], a, b), col if not ring or i % 2 == 0 else ring, bone=TL, k=.05, m=m)
def streifen(p, liste, col, w=.018, m=None):
    for a, b in liste: p.paint(cap(a, b, w, w*.35), col, mir=True, soft=.02, m=m)

@model(.0135)
def baer():
    C, H, D = '#7a4a28', '#c99a63', '#3a2416'
    p, kr = leib(C, '#a87648', 'fell', top=('#8f5a33',.7,1.5), pfote='#5a351d', kralle='#1d1613')
    p.add(ell(.33,.30,.30), C, (0,1.58,.07), bone=HD, k=.08, top=('#94603a',1.45,1.85)).add(ell(.13,.11,.11), C, (.2,1.48,.15), bone=HD, mir=True, k=.07)
    p.add(ell(.155,.115,.16), H, (0,1.485,.33), (8,0,0), bone=HD, k=.045, m='kurz').add(ell(.115,.06,.10), H, (0,1.385,.31), bone=JAW, k=.03, m='kurz')
    p.add(ell(.095,.04,.05), C, (.135,1.70,.30), (0,0,16), bone=HD, mir=True, k=.05, m='kurz')
    ohr_rund(p, C, '#c08a5c', (.25,1.83,.03), .115); p.add(sphere(.1), C, (0,.6,-.44), bone=TL, k=.05)
    r = [p, nase(p, '#17100f', 1.545, 1.15)] + kr + augen(p, '#d08a2a', y=1.62, x=.135, r=.066, lid='#5a3520') + mund(p, y=1.425, b=.085, h=.022, zahn=.035)
    p.paint(cap((.10,1.76,.36),(.21,1.52,.33),.011), '#e0a090', soft=.012, m='haut'); return r + guertel(p, wappen='kreis')

@model(.0135)
def hase():
    C, W, R = '#eef1f7', '#ffffff', '#f3b7c0'
    p, kr = leib(C, W, 'fell', b=(.42,.41,.40), c=(.37,.31,.31), arm=.135, bein=.20, pfote='#dfe6f2', kralle=None, top=('#ffffff',.6,1.3))
    p.add(ell(.29,.28,.28), C, (0,1.57,.07), bone=HD, k=.07).add(ell(.13,.115,.11), W, (.125,1.48,.21), bone=HD, mir=True, k=.05).add(ell(.085,.05,.07), W, (0,1.405,.26), bone=JAW, k=.03, m='kurz')
    ohr_lang(p, C, R, (.12,1.84,.0), (.24,2.30,-.10), .085); p.paint(sphere(.1), '#8d9cc4', (.25,2.36,-.11), mir=True, soft=.08)
    p.add(sphere(.13), W, (0,.62,-.46), bone=TL, k=.03, m='lang').add(ell(.2,.14,.12), W, (0,1.25,.2), bone=CH, k=.08, m='lang')
    r = [p, nase(p, '#e58a98', 1.545, .72)] + kr + augen(p, '#3f7fe0', y=1.63, x=.135, r=.080, lid='#c9cfe0', hoehle='#dfe3ee', zu=.52, zorn=6) + mund(p, y=1.425, b=.05, h=.022, rand='#c98a94')
    t = Part(k=0, vox=.0055, m='horn', mott=0).add(box(.017,.034,.009,.005), '#fffdf2', (.019,1.425,auf(p,0,1.44)+.016), bone=HD, mir=True)
    z = Part(k=.02, vox=.009, m='stoff', mott=.02); z.add(lambda q: np.maximum(np.abs(ell(.30,.29,.29)((q-np.array([0,1.57,.07])))-.028)-.013, np.abs(q[...,1]-1.755+.10*q[...,2])-.032), '#f2f2f2', bone=HD).add(cap((.03,1.76,-.24),(.13,1.62,-.34),.03,.045), '#f2f2f2', bone=HD).add(cap((-.03,1.76,-.24),(-.10,1.58,-.33),.03,.045), '#f2f2f2', bone=HD); return r + [t, z] + guertel(p, wappen='mond')

@model(.0135)
def frosch():
    C, H, D = '#4f9a3a', '#dfe39a', '#24541f'
    p, kr = leib(C, H, 'nass', b=(.53,.45,.48), c=(.42,.32,.34), arm=.14, bein=.215, pfote='#6bb04a', kralle=None, finger=3, hand=1.15, top=('#64b04a',.6,1.6))
    p.add(ell(.40,.23,.33), C, (0,1.52,.08), bone=HD, k=.09).add(ell(.34,.13,.27), H, (0,1.40,.13), bone=JAW, k=.05).add(sphere(.125), C, (.2,1.71,.12), bone=HD, mir=True, k=.05)
    p.paint(ell(.30,.12,.2), H, (0,1.36,.33), soft=.06); rg = np.random.default_rng(4)
    for i in range(46):
        a, y = rg.uniform(1.9, 4.4), rg.uniform(.75, 1.65); q = np.array([np.sin(a)*.42, y, np.cos(a)*.40]); s_ = rg.uniform(.018, .042); p.add(sphere(s_), D if i % 3 else '#7cc25a', q*np.array([1,1,1]) , bone=CH if y < 1.35 else HD, k=.04)
    streifen(p, [((.1,1.2,-.32),(.16,.8,-.40)),((.24,1.6,-.15),(.12,1.66,-.02)),((.5,1.2,.08),(.6,1.0,.14)),((.33,.42,.18),(.42,.3,.12))], D, .04)
    r = [p] + augen(p, '#f0b429', y=1.735, x=.2, r=.098, lid='#3f7f30', lidm='nass', zu=.5, schlitz=False, tief=.35, zorn=10, sp='#101008')
    z = Part(k=0, vox=.007, m='nass', mott=0)
    def linie(q): x = q[..., 0]; return np.hypot(q[..., 1] - (1.475 + .30*x*x), np.maximum(np.abs(x) - .29, 0)) 
    d = p.d; m = Part(k=0, vox=.0075, m='nass', wie=None, mott=0); m.add(lambda q: np.maximum(np.maximum(linie(q) - .013, np.abs(d(q)) - .012), -q[..., 2]), '#1c3316', bone=HD)
    for sx in (1,-1): z.add(sphere(.012), '#1c3316', (sx*.045,1.60,auf(p,.045,1.60)), bone=HD)
    k = Part(k=.02, vox=.010, m='holz', mott=.1).add(torus(.265,.030,.9), '#8a5a2c', (0,1.24,.06), (14,0,0), bone=CH); 
    for i in range(16): a = i*np.pi/8; k.add(sphere(.047), '#7a2f1c' if i % 2 else '#a8562a', (np.sin(a)*.30,1.24-.07*np.cos(a),.05+np.cos(a)*.34), bone=CH, k=0, m='lack')
    return r + [m, z] + guertel(p, wappen='blatt') + [k]

@model(.0135)
def tiger():
    C, W, S = '#d97a24', '#f6ead6', '#1b1310'
    p, kr = leib(C, W, 'fell', b=(.45,.42,.42), c=(.43,.35,.34), arm=.165, bein=.215, pfote='#e08a35', kralle='#efe6d2', top=('#e58a30',.7,1.5))
    p.add(ell(.31,.285,.29), C, (0,1.58,.07), bone=HD, k=.08).add(ell(.17,.15,.09), W, (.235,1.49,.06), (0,20,0), bone=HD, mir=True, k=.05, m='lang').add(ell(.10,.075,.10), W, (.068,1.485,.32), bone=HD, mir=True, k=.035, m='kurz').add(ell(.075,.13,.10), C, (0,1.57,.31), (24,0,0), bone=HD, k=.05, m='kurz').add(ell(.095,.055,.09), W, (0,1.39,.29), bone=JAW, k=.03, m='kurz')
    p.add(ell(.10,.045,.05), W, (.135,1.71,.27), (0,0,20), bone=HD, mir=True, k=.05, m='kurz'); ohr_rund(p, C, '#f3e2cf', (.235,1.82,.02), .105)
    p.paint(sphere(.075), S, (.26,1.90,-.02), mir=True, soft=.04)
    streifen(p, [((.0,1.88,.10),(.0,1.72,.33)),((.055,1.87,.1),(.05,1.75,.30)),((.33,1.62,.12),(.22,1.58,.28)),((.33,1.54,.10),(.23,1.51,.27)),((.31,1.72,.05),(.21,1.72,.22)),((.44,1.0,.05),(.27,1.02,.33)),((.46,.88,.1),(.32,.88,.38)),((.46,.75,.12),(.33,.74,.42)),((.0,1.25,-.33),(.26,1.16,-.30)),((.0,1.1,-.36),(.32,1.0,-.30)),((.0,.94,-.38),(.36,.85,-.30)),((.45,.45,.1),(.30,.42,.22)),((.46,.33,.05),(.32,.31,.2)),], S, .028)
    for y, x, z in ((1.24,.47,0),(1.12,.53,.01),(1.0,.60,.03),(.90,.65,.08),(.80,.69,.14)): p.paint(lambda q, y=y, x=x, z=z: np.maximum(np.abs((q[...,1]-y) + .55*(q[...,0]-x) - .5*(q[...,2]-z)) - .020*np.clip((q[...,0]-x+.13)*7,0,1), .33-q[...,0]), S, mir=True, soft=.02)
    schwanz(p, [(0,.55,-.42),(0,.50,-.60),(.05,.62,-.76),(.10,.82,-.80),(.10,.98,-.74),(.05,1.08,-.68)], .07, .055, C, S)
    r = [p, nase(p, '#c75f5c', 1.56, .95)] + kr + augen(p, '#e8c52c', y=1.635, x=.13, r=.066, lid='#2a1a10', zorn=22, zu=.36) + mund(p, y=1.425, b=.085, h=.026, zahn=.055, rand='#2a1614')
    return r + guertel(p, wappen='raute')

@model(.0135)
def walross():
    C, H, D = '#8a6a5c', '#b39080', '#5c443b'
    p, kr = leib(C, '#a27f70', 'haut', b=(.56,.47,.51), c=(.47,.35,.39), arm=.175, bein=.235, pfote='#6d5347', kralle='#d9c9b0', hand=1.12, top=('#957365',.6,1.5))
    p.add(ell(.33,.29,.31), C, (0,1.56,.06), bone=HD, k=.10).add(ell(.155,.125,.13), H, (.095,1.46,.31), bone=HD, mir=True, k=.05).add(ell(.1,.06,.09), C, (0,1.35,.27), bone=JAW, k=.04)
    f = lambda q: (np.abs(np.sin((q[...,1]*1.0+.25*q[...,2])*46+1.2*noise(q,4)))*.010 - .005) * np.clip((q[...,1]-1.12)*6,0,1)*np.clip((1.42-q[...,1])*8,0,1) + noise(q, 16)*.004; p.post = f
    z = Part(k=.02, vox=.0095, m='horn', mott=.03); 
    for sx in (1,-1): z.add(cap((sx*.10,1.42,.36),(sx*.125,1.22,.45),.050,.043), '#f4e8cc', bone=HD).add(cap((sx*.125,1.22,.45),(sx*.115,.99,.46),.043,.014), '#fff7e2', bone=HD).add(torus(.050,.013), '#ffcf5a', (sx*.122,1.27,.435), (-20,0,0), bone=HD, m='gold', k=0)
    b = Part(k=0, vox=.0062, m='horn', mott=0); rg = np.random.default_rng(2)
    for i in range(30):
        x, y = rg.uniform(.03,.2), rg.uniform(1.40,1.52); zz = auf(p, x, y); b.add(cap((x,y,zz-.01),(x*1.35,y-.07-.05*rg.random(),zz+.06),.0062,.003), '#e9dcc4', bone=HD, mir=True)
    r = [p, nase(p, '#3a2a26', 1.575, .95)] + kr + augen(p, '#5a7d8c', y=1.67, x=.145, r=.060, lid='#6b5044', zu=.30, zorn=-6) + [z, b]
    # weisse Augenbrauen und Fellumhang
    u = Part(k=.05, vox=.0125, m='lang', wie=p, mott=.05); d0 = p.d; u.add(lambda q: np.maximum(np.abs(d0(q) - .02) - .034, np.maximum(np.abs(q[...,1]-1.215+.20*q[...,2]) - .075, np.abs(q[...,0])-.5)), '#e6ddd0', bone=CH); br = Part(k=.03, vox=.009, m='lang').add(ell(.075,.026,.032), '#efe6d8', (.145,1.755,auf(p,.145,1.755)), (0,0,-12), bone=HD, mir=True)
    return r + [u, br] + guertel(p, wappen='welle')

@model(.0135)
def rpanda():
    C, W, S = '#a63f1c', '#f8efe2', '#23130f'
    p, kr = leib(C, S, 'fell', b=(.45,.42,.42), c=(.38,.31,.31), arm=.14, bein=.205, pfote=S, kralle='#efe6d2', top=('#b84a22',.7,1.4))
    for a in ((.45,1.13,0),(.62,.93,.05),(.70,.74,.18)): p.paint(sphere(.19), S, a, mir=True, soft=.12)
    p.paint(ell(.3,.36,.3), S, (.28,.28,.03), mir=True, soft=.12)
    p.add(ell(.33,.28,.29), C, (0,1.57,.07), bone=HD, k=.08, top=('#c4552a',1.5,1.85)).add(ell(.15,.12,.10), W, (.23,1.49,.10), (0,24,0), bone=HD, mir=True, k=.05).add(ell(.115,.085,.13), W, (0,1.485,.31), bone=HD, k=.04, m='kurz').add(ell(.08,.05,.08), W, (0,1.40,.28), bone=JAW, k=.03, m='kurz')
    p.paint(ell(.055,.032,.2), W, (.135,1.735,.3), (0,0,-14), mir=True, soft=.03); p.paint(cap((.16,1.58,.36),(.21,1.43,.32),.032), '#7a2a12', mir=True, soft=.03)
    spitzohr(p, C, W, (.245,1.82,.02), .15, .115, -26); p.paint(ell(.17,.2,.05), W, (.25,1.84,.065), (-6,12,-26), mir=True, soft=.03, a=.6)
    schwanz(p, [(0,.52,-.42),(.02,.44,-.60),(.10,.48,-.78),(.2,.62,-.90),(.26,.80,-.94),(.26,.98,-.90),(.22,1.12,-.82)], .10, .125, C, '#e9b98a', m='lang')
    r = [p, nase(p, '#17100f', 1.535, .85)] + kr + augen(p, '#6b3f1a', y=1.625, x=.135, r=.074, lid='#4a1c0e', hoehle='#5a2412', zu=.5, zorn=8) + mund(p, y=1.425, b=.07, h=.024, zahn=.022)
    q = Part(k=0, vox=.008, m='blatt', mott=.05)   # Bambusblatt hinter dem Ohr
    for i, a in enumerate((-30, 0, 32)): q.add(ell(.028,.13,.008), ('#5fae3a','#7cc84a','#4c9430')[i], (-.36-.06*np.sin(np.radians(a)),1.80+.05*np.cos(np.radians(a)),.02), (10,0,40+a), bone=ER)
    return r + [q] + guertel(p, wappen='blatt')

@model(.0135)
def hirsch():
    C, W, D = '#b98a62', '#f7e9db', '#6b4a35'
    p, kr = leib(C, W, 'fell', b=(.45,.42,.42), c=(.46,.37,.37), arm=.16, bein=.205, pfote=D, kralle=None, top=('#c99a70',.7,1.5))
    p.add(ell(.24,.25,.26), C, (0,1.60,.05), bone=HD, k=.09).add(cap((0,1.57,.14),(0,1.47,.36),.155,.10), C, bone=HD, k=.05, m='kurz').add(ell(.09,.05,.11), W, (0,1.39,.30), bone=JAW, k=.03, m='kurz').add(ell(.33,.19,.24), W, (0,1.26,.07), bone=CH, k=.09, m='lang')
    p.paint(cap((0,1.80,.22),(0,1.58,.42),.045,.02), W, soft=.04); rg = np.random.default_rng(7)
    for i in range(34): a, y = rg.uniform(1.75, 4.5), rg.uniform(.7,1.2); p.paint(sphere(rg.uniform(.022,.036)), W, (np.sin(a)*.42,y,np.cos(a)*.39), soft=.02)
    ohr_lang(p, C, '#f2c9b8', (.22,1.72,0), (.42,1.78,-.05), .075, .5); p.add(ell(.07,.12,.06), W, (0,.62,-.44), (30,0,0), bone=TL, k=.03)
    g = Part(k=.03, vox=.0105, m='holz', mott=.12); K = '#6a4a34'
    for sx in (1,-1):
        P = lambda x, y, z: (sx*x, y, z); g.add(cap(P(.10,1.80,.05),P(.24,2.02,-.04),.046,.038), K, bone=HD).add(cap(P(.24,2.02,-.04),P(.42,2.20,-.02),.038,.030), K, bone=HD).add(cap(P(.42,2.20,-.02),P(.50,2.44,.05),.030,.014), K, bone=HD)
        g.add(cap(P(.17,1.90,.01),P(.20,2.02,.20),.030,.013), K, bone=HD).add(cap(P(.30,2.08,-.03),P(.26,2.32,.03),.028,.012), K, bone=HD).add(cap(P(.42,2.20,-.02),P(.60,2.26,.08),.026,.012), K, bone=HD).add(cap(P(.46,2.32,.02),P(.38,2.46,.0),.020,.010), K, bone=HD)
    bl = Part(k=0, vox=.0095, m='blatt', mott=.03)   # Kirschblueten am Geweih
    for i, (x, y, z) in enumerate([(.19,2.03,.19),(.27,2.33,.04),(.52,2.45,.05),(.60,2.27,.09),(.37,2.47,0),(.33,2.12,.01),(.44,2.25,.02),(.13,1.87,.09)]):
        for sx in (1,-1):
            s_ = .036 + .012*((i*7+(sx>0)) % 3)
            for j in range(5): a = j*2*np.pi/5 + i; bl.add(ell(s_*.72,s_*.72,s_*.3), ('#ffc3d6','#ff9fc0','#ffe0ea')[(i+j) % 3], (sx*x+np.cos(a)*s_*.8,y+np.sin(a)*s_*.8,z+.02), (0,0,0), bone=HD)
            bl.add(sphere(s_*.34), '#ffd76a', (sx*x,y,z+.032), bone=HD)
    return [p, nase(p, '#1c1414', 1.505, .95)] + augen(p, '#7a4bd0', y=1.655, x=.125, r=.066, lid='#5a3d2c', zu=.42) + mund(p, y=1.415, b=.055, h=.014) + [g, bl] + guertel(p, wappen='blatt', seil=True)

@model(.0135)
def yeti():
    C, F, I = '#dbe8f4', '#5f86b8', '#9fe4ff'
    p, kr = leib(C, '#eef6fc', 'lang', b=(.50,.44,.46), c=(.50,.38,.38), arm=.19, bein=.225, pfote='#4f76a8', pm='haut', kralle='#1f3350', hand=1.2, top=('#f3f9ff',.6,1.5))
    p.add(ell(.31,.31,.29), C, (0,1.60,.05), bone=HD, k=.09).add(ell(.23,.20,.13), F, (0,1.55,.24), bone=HD, k=.05, m='haut').add(ell(.19,.095,.14), F, (0,1.40,.24), bone=JAW, k=.04, m='haut').add(ell(.20,.045,.07), F, (0,1.69,.32), bone=HD, k=.05, m='haut').add(ell(.055,.05,.045), '#46699a', (0,1.575,.37), bone=HD, k=.03, m='haut')
    p.paint(ell(.2,.1,.2), '#3f6394', (0,1.63,.36), soft=.05, a=.7)
    h = Part(k=.03, vox=.0105, m='eis', mott=.04)
    for sx in (1,-1): h.add(cap((sx*.22,1.80,.02),(sx*.40,1.90,.04),.085,.066), '#7cc8ee', bone=HD).add(cap((sx*.40,1.90,.04),(sx*.47,2.10,.12),.066,.040), '#a6e2ff', bone=HD).add(cap((sx*.47,2.10,.12),(sx*.41,2.27,.20),.040,.008), '#e2f8ff', bone=HD)
    e = Part(k=0, vox=.0095, m='eis', mott=.04)
    for x, y, z, r1, L in ((.40,1.33,-.08,.05,.22),(.27,1.36,-.20,.045,.25),(.50,1.26,.02,.04,.17),(.10,1.38,-.27,.04,.2)): e.add(cap((x,y,z),(x*1.35,y+L,z-.10),r1,.006), I, bone=CH, mir=True)
    z = Part(k=0, vox=.0065, m='horn', mott=0).add(cap((.095,1.42,.355),(.105,1.51,.385),.024,.006), '#fff8e6', bone=JAW, mir=True).add(cap((.035,1.425,.375),(.035,1.46,.385),.014,.007), '#fff8e6', bone=JAW, mir=True)
    m = mund(p, y=1.45, b=.13, h=.024, rand='#2c456c'); return [p] + kr + augen(p, '#8ff0ff', y=1.64, x=.105, r=.058, lid='#3d5f90', zu=.30, zorn=20) + m + [h, e, z] + guertel(p, wappen='raute', seil=True)

@model(.0135)
def golem():
    C, D, G = '#574d50', '#352e33', '#ff4a08'
    p, kr = leib(C, None, 'stein', b=(.52,.43,.46), c=(.52,.39,.40), arm=.20, bein=.235, pfote=D, kralle=None, hand=1.35, finger=3, zehen=False, k=.05, pec=.03)
    p.add(ell(.27,.25,.26), C, (0,1.57,.06), bone=HD, k=.05).add(box(.25,.06,.09,.04), D, (0,1.70,.24), (12,0,0), bone=HD, k=.03).add(box(.20,.085,.15,.05), D, (0,1.42,.20), bone=JAW, k=.02)
    for x, y, z, s_, rz in ((.52,1.30,0,.17,20),(.40,1.42,-.08,.12,-10),(.66,1.16,.02,.12,30)): p.add(box(s_,s_*.8,s_*.9,.05), D, (x,y,z), (10,20,rz), bone=AL, bone2=AR, mir=True, k=.03)
    for x, y, z, s_ in ((.2,1.32,-.28,.13),(0,1.12,-.36,.15),(.24,.98,-.34,.12)): p.add(box(s_,s_,s_*.7,.04), D, (x,y,z), (20,15,25), bone=CH, mir=x > 0, k=.03)
    # Platten und Glutrisse: Zellmuster
    rg = np.random.default_rng(11); P = np.stack([rg.uniform(-.85,.85,90), rg.uniform(0,1.95,90), rg.uniform(-.55,.6,90)], -1)
    def riss(q):
        s0 = q.shape[:-1]; f = q.reshape(-1, 3); f = f + np.stack([noise(f, 7), noise(f+3, 7), noise(f+7, 7)], -1)*.03; out = np.empty(len(f))
        for i in range(0, len(f), 60000): d = np.sort(np.sqrt(((f[i:i+60000, None]-P[None])**2).sum(-1)), 1)[:, :2]; out[i:i+60000] = d[:, 1]-d[:, 0]
        return out.reshape(s0)
    p.post = lambda q: .022*np.clip(1 - riss(q)/.035, 0, 1) + noise(q, 11)*.008; p.paint(lambda q: riss(q) - .013, G, m='glut', soft=.012)
    kern = Part(k=0, vox=.0105, m='glut', mott=.2).add(ell(.10,.12,.06), '#ffb03a', (0,1.0,.40), bone=CH)
    a = Part(k=0, vox=.0075, m='glut', mott=0).add(ell(.058,.034,.04), '#ffd257', (.105,1.615,.275), (0,0,16), bone=LID, mir=True); a.dreh = (0,1.615,.275)
    h = Part(k=.03, vox=.0115, m='stein', mott=.1)
    for sx in (1,-1): h.add(cap((sx*.17,1.76,.04),(sx*.34,1.92,.05),.075,.055), D, bone=HD).add(cap((sx*.34,1.92,.05),(sx*.32,2.14,.14),.055,.012), D, bone=HD, top=('#ff7a1e',1.98,2.16))
    m = Part(k=0, vox=.008, m='glut', mott=0).add(lambda q: np.maximum(np.maximum(np.abs(q[...,1]-1.49-.02*np.abs(np.abs(q[...,0]*18)%2-1)) - .013, np.abs(q[...,0])-.15), np.abs(q[...,2]-.33)-.03), '#ff8a1e', bone=HD)
    return [p, kern, a, h, m] + guertel(p, wappen='kreis', seil=True)

@model(.0135)
def kroete():
    C, H, S = '#4c7f78', '#d9d3a2', '#5a4630'
    p, kr = leib(C, H, 'schuppe', b=(.50,.45,.44), c=(.45,.35,.33), arm=.17, bein=.225, pfote='#3c6a66', kralle='#e6dcc0', hand=1.1, finger=3, top=('#5c938a',.6,1.5))
    p.add(ell(.27,.235,.29), C, (0,1.56,.10), bone=HD, k=.08).add(ell(.17,.10,.12), '#6fa39a', (0,1.52,.31), bone=HD, k=.05).add(ell(.16,.065,.15), H, (0,1.41,.24), bone=JAW, k=.03).add(ell(.11,.04,.06), C, (.12,1.695,.26), (0,0,16), bone=HD, mir=True, k=.03)
    d = Part(k=.03, vox=.0125, m='horn', mott=.12, soft=.1); d.add(lambda q: np.maximum(ell(.56,.60,.36)(q-np.array([0,.95,-.20])), q[...,2]+.10), S, bone=CH)
    hx = []; 
    for j, y in enumerate((.55,.80,1.05,1.30)):
        for i in range(-2,3):
            x = (i + .5*(j % 2))*.25
            if abs(x) < .52: hx.append((x, y))
    hx = np.array(hx); 
    def zell(q): e = np.sort(np.stack([np.hypot(q[...,0]-a, (q[...,1]-b)*1.05) for a, b in hx], -1), -1)[..., :2]; return e[..., 1]-e[..., 0], e[..., 0]
    d.post = lambda q: np.where(q[...,2] < -.12, .030*np.clip(1-zell(q)[0]/.05,0,1) - .030*np.clip(1-zell(q)[1]/.12,0,1), 0); d.paint(lambda q: zell(q)[0]-.030, '#2c2118', soft=.03); d.paint(lambda q: zell(q)[1]-.045, '#a07c3c', soft=.06)
    ra = Part(k=.02, vox=.0115, m='gold', mott=.04).add(lambda q: np.hypot(ell(.575,.615,.5)((q-np.array([0,.95,-.10])))*1.0, q[...,2]+.115)-.036, '#e0b04a', bone=CH)
    st = Part(k=0, vox=.0095, m='horn', mott=.05)
    for x, y in ((0,1.18),(.25,1.05),(-.25,1.05),(.0,.80),(.25,.62),(-.25,.62)): z = -.20-.36*np.sqrt(max(0,1-(x/.56)**2-((y-.95)/.60)**2)); st.add(cap((x,y,z),(x*1.15,y+.05,z-.15),.06,.008), '#e6d3a0', bone=CH)
    b = Part(k=.03, vox=.0095, m='lang', mott=.05).add(cap((0,1.35,.33),(0,1.17,.40),.065,.02), '#eef3ee', bone=JAW).add(cap((.12,1.52,.38),(.27,1.44,.44),.026,.008), '#eef3ee', bone=HD, mir=True)
    n = Part(k=0, vox=.006, m='nass', mott=0).add(sphere(.012), '#16302e', (.04,1.565,auf(p,.04,1.565)), bone=HD, mir=True)
    return [p, d, ra, st, b, n] + kr + augen(p, '#ffb02a', y=1.635, x=.125, r=.060, lid='#33605a', lidm='schuppe', schlitz=True, zu=.34, zorn=18) + mund(p, y=1.465, b=.12, h=.012, rand='#33605a') + guertel(p, wappen='welle', seil=True)

@model(.0125)
def robot():
    W, D, N, M_ = '#d9dee6', '#22252e', '#22e0ff', '#ff2fa0'
    p, kr = leib(D, None, 'gummi', b=(.44,.40,.40), c=(.38,.30,.31), arm=.13, bein=.18, pfote=D, kralle=None, zehen=False, hand=.9, finger=4)
    def schale(d0, off, th, maske, col, bone, bone2=None, m='lack', wie=None): 
        q = Part(k=0, vox=.0115, m=m, mott=.01); q.add(lambda v: np.maximum(np.abs(d0(v)-off)-th, maske(v)), col, bone=bone); return q
    T = Part(k=.02, m='lack', vox=.0115, mott=.01, soft=.02)
    fug = lambda v: np.minimum(np.minimum(np.abs(v[...,0]), np.abs(np.abs(v[...,0])-.30)), np.abs(v[...,1]-.93)) - .008
    T.add(lambda v: np.maximum(np.maximum(ell(.52,.46,.48)(v-np.array([0,.80,.06])), -ell(.47,.41,.43)(v-np.array([0,.80,.06]))), np.maximum(-(v[...,1]-.63), -fug(v))), W, bone=BL, k=0)
    T.add(lambda v: np.maximum(box(.42,.19,.34,.13)((v-np.array([0,1.19,-.01]))), -box(.3,.3,.3,.05)(v-np.array([0,1.42,.0]))), W, bone=CH, k=.0)
    for f, b_, b2 in ((lambda v: box(.20,.17,.20,.10)((v-np.array([.50,1.22,0]))@rot(0,0,-18)), AL, AR), (lambda v: cyl(.165,.15,.05,.14)((v-np.array([.665,.86,.11]))@rot(-28,0,15)), FL, FR), (lambda v: cyl(.20,.15,.06,.225)(v-np.array([.29,.31,.03])), LL, LR), (lambda v: np.maximum(box(.18,.12,.25,.08)(v-np.array([.30,.115,.09])), -v[...,1]+.01), UL, UR)): T.add(f, W, bone=b_, bone2=b2, mir=True, k=0)
    K = Part(k=.03, m='lack', vox=.0105, mott=.01).add(box(.36,.26,.30,.20), W, (0,1.62,.05), bone=HD).add(cyl(.11,.05,.03), '#ff3b6b', (.36,1.62,.05), (0,0,90), bone=EL, bone2=ER, mir=True, k=0).add(box(.05,.05,.17,.03), '#ff3b6b', (0,1.88,.02), bone=HD, k=.01)
    V = Part(k=0, m='auge', vox=.0095, mott=0).add(lambda v: np.maximum(box(.30,.165,.29,.15)(v-np.array([0,1.60,.09])), -v[...,2]+.2), '#0a0d18', bone=HD)
    zf = auf(V, .12, 1.62)
    A = Part(k=0, m='neon', vox=.0065, mott=0).add(lambda v: np.maximum(np.abs(np.hypot(v[...,0], v[...,1]+.02)-.055)-.013, -v[...,1]-.012 + 0*v[...,0]) + 0*np.maximum(np.abs(v[...,2])-.02,0), N, (.125,1.615,zf), bone=LID, mir=True); f0 = A.pr[0][0]; A.pr = [(lambda v: np.maximum(np.maximum(np.abs(np.hypot(np.abs(v[...,0])-.125, v[...,1]-1.605)-.055)-.013, 1.60-v[...,1]), np.abs(v[...,2]-zf)-.014), hexc(N), LID, 0, MAT['neon'], None)]; A.dreh = (0,1.615,zf)
    A.add(lambda v: np.maximum(np.maximum(np.abs(v[...,1]-1.51-.35*v[...,0]**2*4)-.010, np.abs(v[...,0])-.075), np.abs(v[...,2]-auf(V,0,1.51))-.014), M_, bone=JAW)
    L = Part(k=0, m='neon', vox=.009, mott=0).add(torus(.085,.017), N, (0,1.0,.505), (78,0,0), bone=BL).add(sphere(.045), '#bff8ff', (0,1.0,.505), bone=BL)
    for y0 in (.92,): L.add(torus(.150,.013), M_, (.655,.80,.135), (-28,0,15), bone=FL, bone2=FR, mir=True).add(torus(.215,.013), M_, (.29,.43,.03), bone=LL, bone2=LR, mir=True)
    L.add(cap((.40,1.36,.12),(.52,1.36,.12),.014,.014), N, bone=AL, bone2=AR, mir=True)
    X = Part(k=0, m='metall', vox=.0105, mott=.02).add(cap((.17,1.30,-.30),(.17,1.62,-.42),.06,.05), '#8e96a4', bone=CH, mir=True).add(torus(.052,.016), '#ffb52e', (.17,1.62,-.42), (-20,0,0), bone=CH, mir=True).add(cap((.36,1.70,.05),(.40,1.98,-.02),.012,.008), '#8e96a4', bone=EL, bone2=ER, mir=True).add(box(.24,.17,.10,.04), '#5b6270', (0,1.08,-.38), bone=CH)
    L.add(sphere(.028), M_, (.40,1.99,-.02), bone=EL, bone2=ER, mir=True); p.paint(lambda q: np.abs((q[...,1]*26) % 1 - .5)*.04 - .006, '#3a3f4c', soft=.006)
    return [p, T, K, V, A, L, X] + guertel(p, wappen='blitz')

@model(.0135)
def loewe():
    C, W, M_ = '#d9a04a', '#f7e6c4', '#7a2a5e'
    p, kr = leib(C, W, 'fell', b=(.48,.44,.44), c=(.48,.38,.37), arm=.18, bein=.225, pfote='#e2ae5c', kralle='#fff2d0', top=('#e8b45c',.7,1.4))
    p.add(ell(.29,.28,.28), C, (0,1.60,.09), bone=HD, k=.07).add(ell(.105,.08,.11), W, (.07,1.50,.34), bone=HD, mir=True, k=.035, m='kurz').add(ell(.085,.14,.11), C, (0,1.595,.335), (24,0,0), bone=HD, k=.05, m='kurz').add(ell(.10,.06,.10), W, (0,1.40,.31), bone=JAW, k=.03, m='kurz').add(ell(.105,.04,.05), C, (.13,1.725,.30), (0,0,18), bone=HD, mir=True, k=.05, m='kurz')
    q = Part(k=.09, vox=.0145, m='lang', soft=.2, mott=.12)   # Sternenmaehne: Nachtblau nach Gold
    for i in range(22):
        a = i/22*2*np.pi; R0 = .36 + .03*np.sin(i*2.4); x, y = np.sin(a)*R0, 1.57+np.cos(a)*R0*.98; q.add(cap((x*.72,1.57+(y-1.57)*.72,.06),(x*1.28,1.57+(y-1.57)*1.22-.05,-.16),.125,.055), '#4a1f6e' if i % 2 else '#6b2a86', bone=HD if y > 1.5 else CH, top=('#c2477a',1.35,2.05))
    q.add(ell(.36,.36,.22), '#3a1a5c', (0,1.55,-.14), bone=HD).add(ell(.30,.24,.18), '#4a1f6e', (0,1.22,.20), bone=CH, top=('#8a3278',1.0,1.4)).add(ell(.40,.26,.24), '#3a1a5c', (0,1.24,-.12), bone=CH); q.sub(ell(.255,.27,.4), (0,1.585,.30), k=.05)
    rg = np.random.default_rng(5); s_ = Part(k=0, vox=.0085, m='neon', mott=0)
    for i in range(30): 
        a, R0 = rg.uniform(0, 6.28), rg.uniform(.38,.50); v = np.array([np.sin(a)*R0, 1.55+np.cos(a)*R0, rg.uniform(-.05,.10)]); s_.add(star(rg.uniform(.018,.034),.45,.010,.004), '#fff0b0', v, bone=HD if v[1] > 1.45 else CH)
    ohr_rund(p, C, '#f3dcb8', (.225,1.85,.07), .09)
    kr2 = Part(k=.012, vox=.0088, m='gold', mott=.02, soft=.02); G = '#ffc940'
    kr2.add(lambda v: np.maximum(np.abs(np.hypot(v[...,0], v[...,2]*1.05-.03)-.215)-.016, np.maximum(1.875-v[...,1], v[...,1]-1.93-.115*np.abs(np.cos(np.arctan2(v[...,0], v[...,2]-.03)*4))**2)), G, bone=HD).add(torus(.222,.022,.8), G, (0,1.885,.03), bone=HD)
    ed = Part(k=0, vox=.0078, m='auge', mott=0)
    for i in range(8): a = i*np.pi/4; ed.add(sphere(.030), ('#ff2b5e','#27c7ff')[i % 2], (np.sin(a)*.232,1.925,.03+np.cos(a)*.222), bone=HD); kr2.add(sphere(.024), G, (np.sin(a)*.215,2.065,.03+np.cos(a)*.205), bone=HD)
    schwanz(p, [(0,.55,-.42),(0,.46,-.62),(.06,.56,-.80),(.13,.76,-.86),(.15,.94,-.82)], .055, .042, C); q.add(ell(.09,.15,.09), '#4a1f6e', (.16,1.08,-.80), bone=TL, k=0, top=('#c2477a',.95,1.2))
    sch = Part(k=.02, vox=.0105, m='gold', mott=.03).add(ell(.19,.10,.17), G, (.50,1.31,0), (0,0,-24), bone=AL, bone2=AR, mir=True).add(torus(.135,.026), G, (.675,.81,.135), (-28,0,15), bone=FL, bone2=FR, mir=True); sch.sub(ell(.19,.11,.17), (.485,1.262,0), (0,0,-24), mir=True, k=.01)
    return [p, q, s_, nase(p, '#2a1418', 1.575, 1.05), kr2, ed, sch] + kr + augen(p, '#ffb400', y=1.655, x=.13, r=.066, lid='#6b4318', zorn=20, zu=.36) + mund(p, y=1.435, b=.085, h=.026, zahn=.055) + guertel(p, wappen='krone', seil=True)
