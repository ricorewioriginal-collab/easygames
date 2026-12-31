"""Bauten, Steine, Lichter und Gaben der sechs Welten. Meter, stehen auf y = 0."""
import numpy as np
from sdf import *
M = {}
def ding(vox, floor=None):
    def w(fn): M[fn.__name__] = (fn, vox, 1, None, floor); return fn
    return w
ST, STD, HO, RO, GO = '#a7a59c', '#6f6e69', '#6b4630', '#b3261c', '#ffc95a'
def ring(n, f): return [f(i, i*2*np.pi/n) for i in range(n)]
def dach(w, h, d, auf=.18):
    """geschwungenes Tempeldach, Ecken ziehen nach oben"""
    def f(p):
        x, y, z = np.abs(p[..., 0]), p[..., 1], np.abs(p[..., 2]); u, v = x/w, z/d; m = np.maximum(u, v); e = np.minimum(u, v); t = np.clip(1-m, 0, 1); top = h*t**1.55 + auf*np.clip(m, 0, 1.2)**4*(e**3); dy = np.abs(y - top) - .05
        q = np.maximum(m - 1, 0)*max(w, d); return np.hypot(np.maximum(dy, 0), q)*.72 + np.minimum(dy, 0)*.6
    return f
def ziegel(w, d, n=16):
    return lambda p: np.where(np.abs(p[..., 0])/w > np.abs(p[..., 2])/d, np.sin(p[..., 2]*n*2*np.pi/ d*.5), np.sin(p[..., 0]*n*2*np.pi/w*.5))*.012
def flicken(fl, n=.02): return lambda p: noise(p, fl)*n

@ding(.022, 0)
def laterne():
    p = Part(k=.03, m='stein', mott=.12); p.add(cyl(.36,.08,.03), ST, (0,.08,0)).add(cyl(.26,.06,.03), ST, (0,.21,0)).add(cyl(.13,.42,.03,.11), ST, (0,.66,0)).add(cyl(.17,.03,.02), ST, (0,.68,0)).add(cyl(.18,.07,.03,.33), ST, (0,1.13,0)).add(box(.27,.05,.27,.02), ST, (0,1.23,0))
    for sx in (1,-1):
        for sz in (1,-1): p.add(box(.045,.17,.045,.015), ST, (sx*.19,1.42,sz*.19), k=.01)
    p.add(dach(.50,.26,.50,.14), STD, (0,1.60,0), k=.02).add(sphere(.085), ST, (0,1.93,0)).add(cap((0,1.95,0),(0,2.08,0),.05,.012), ST); p.post = flicken(9, .010); p.paint(lambda q: .55-q[...,1]-noise(q,5)*.3, '#6d8a4a', soft=.2, a=.55)
    g = Part(k=0, m='glut', mott=0).add(box(.13,.14,.13,.05), '#ffb347', (0,1.42,0)); return [p, g]
@ding(.055, 0)
def torii():
    p = Part(k=.04, m='lack', mott=.08)
    for sx in (1,-1): p.add(cap((sx*2.05,0,0),(sx*1.9,4.5,0),.23,.19), RO).add(cyl(.33,.32,.05), '#26201f', (sx*2.05,.3,0), k=.0)
    p.add(box(2.75,.15,.13,.03), RO, (0,3.6,0)).add(box(.18,.42,.10,.03), RO, (0,4.05,0))
    p.add(lambda q: np.maximum(np.maximum(np.abs(q[...,1]-4.62-.045*q[...,0]**2)-.16, np.abs(q[...,0])-3.05), np.abs(q[...,2])-.21)*.9, RO, k=.0); s = Part(k=0, m='stoffx', vox=.045).add(lambda q: np.maximum(np.maximum(np.abs(q[...,1]-4.87-.05*q[...,0]**2)-.09, np.abs(q[...,0])-3.3), np.abs(q[...,2])-.33)*.9, '#2a2627')
    t = Part(k=0, m='gold', vox=.03).add(box(.26,.34,.03,.02), GO, (0,4.08,.13)); t.paint(box(.2,.28,.2,.01), '#1c2350', (0,4.08,.13), m='lack', soft=.02)
    r = Part(k=0, m='seil', vox=.035)
    def tau(q): x = q[...,0]; y = 3.22+.065*x*x; R = .15-.012*x*x; o = [np.hypot(q[...,1]-y-np.cos(x*5+i*2.09)*R*.5, q[...,2]-.28-np.sin(x*5+i*2.09)*R*.5)-R*.58 for i in range(3)]; return np.maximum(np.min(o, 0)*.7, np.abs(x)-1.85)
    r.add(tau, '#e6d6a6'); w = Part(k=0, m='matt', vox=.03)
    for x in (-1.2,-.4,.4,1.2):
        for j in range(4): w.add(box(.10,.11,.012,.008), '#fdfdf8', (x+(.05 if j%2 else -.05),3.05+.065*x*x-j*.19,.30), (0,0,22 if j%2 else -22))
    return [p, s, t, r, w]
@ding(.02)
def lampion():
    p = Part(k=0, m='glut', mott=.03).add(lambda q: (ell(.27,.33,.27)(q) + .010*np.abs(np.sin(q[...,1]*42))), '#ff5a2a')
    k = Part(k=0, m='lack').add(cyl(.13,.035,.01), '#201512', (0,.32,0)).add(cyl(.13,.035,.01), '#201512', (0,-.32,0)); t = Part(k=0, m='gold').add(cap((0,-.34,0),(0,-.62,0),.012,.03), GO); return [p, k, t]
@ding(.024, 0)
def trommel():
    f = Part(k=0, m='holz', mott=.1).add(lambda q: np.maximum(np.hypot(q[...,1]-1.0, q[...,0])-(.62+.16*np.clip(1-(q[...,2]/.62)**2,0,1)), np.abs(q[...,2])-.60), '#8a2c1c'); h = Part(k=0, m='haut', mott=.05).add(cyl(.60,.02,.01), '#f1e2c2', (0,1.0,.61), (90,0,0)).add(cyl(.60,.02,.01), '#f1e2c2', (0,1.0,-.61), (90,0,0))
    n = Part(k=0, m='gold'); [n.add(sphere(.036), GO, (np.cos(a)*.635,1.0+np.sin(a)*.635,s*.55)) for a in np.arange(22)*2*np.pi/22 for s in (1,-1)]
    z = Part(k=.03, m='holz', mott=.1)
    for s in (1,-1): z.add(cap((-.75,.03,s*.42),(.45,.75,s*.42),.06,.06), HO).add(cap((.75,.03,s*.42),(-.45,.75,s*.42),.06,.06), HO)
    z.add(cap((-.6,.12,-.5),(-.6,.12,.5),.05,.05), HO).add(cap((.6,.12,-.5),(.6,.12,.5),.05,.05), HO); m = Part(k=0, m='lack', vox=.015).add(lambda q: np.maximum(np.abs(q[...,2]-.632)-.006, np.min([np.hypot(q[...,0]-.16*np.cos(a), q[...,1]-1.0-.16*np.sin(a))-.13 for a in np.arange(3)*2.0944+.5],0)), '#17171b'); return [f, h, n, z, m]
@ding(.085, 0)
def pagode():
    w = Part(k=0, m='haut', mott=.03); h = Part(k=0, m='lack', mott=.06); d = Part(k=.02, m='stein', mott=.06); g = Part(k=0, m='glut', mott=.1); s = Part(k=.05, m='stein', mott=.1).add(box(2.7,.35,2.7,.08), ST, (0,.35,0)).add(box(2.3,.2,2.3,.06), ST, (0,.8,0)); y = 1.0
    for i in range(5):
        b = 1.75-.24*i; hh = .72-.05*i; w.add(box(b,hh,b,.03), '#efe4d2', (0,y+hh,0))
        for a in (0,90): 
            for x in (-.98,-.33,.33,.98): R = rot(0,a,0); [h.add(box(.075,hh,.075,.02), RO, R @ np.array([x*b,y+hh,sz*b*1.0]), (0,a,0)) for sz in (1,-1)]
            for sz in (1,-1): g.add(box(b*.2,hh*.55,.05,.02), '#ffb861', rot(0,a,0) @ np.array([0,y+hh*.9,sz*(b+.0)]), (0,a,0)); h.add(box(b*1.02,.06,.08,.02), RO, rot(0,a,0) @ np.array([0,y+hh*1.85,sz*b]), (0,a,0))
        f0 = dach(b*1.72,.62,b*1.72,.42); z = ziegel(b*1.72,b*1.72,20); d.add(lambda q, f0=f0, z=z: f0(q)+z(q), '#2f4a52', (0,y+hh*2-.02,0)); y += hh*2+.36
    t = Part(k=.02, m='gold').add(cap((0,y,0),(0,y+2.0,0),.07,.03), GO); [t.add(torus(.26-.03*i,.05), GO, (0,y+.4+.22*i,0)) for i in range(6)]; t.add(sphere(.13), GO, (0,y+2.0,0)); return [s, w, h, d, g, t]
@ding(.026, 0)
def loewenwache():
    p = Part(k=.09, m='stein', mott=.1); p.add(box(.52,.26,.72,.05), ST, (0,.26,0), k=.02).add(box(.44,.10,.62,.04), ST, (0,.60,0), k=.02)
    p.add(ell(.30,.36,.36), ST, (0,1.02,-.16)).add(ell(.31,.36,.28), ST, (0,1.28,.12)).add(cap((.19,1.2,.28),(.21,.75,.40),.115,.10), ST, mir=True).add(ell(.12,.08,.16), ST, (.21,.74,.46), mir=True).add(ell(.17,.24,.28), ST, (.27,.86,-.18), mir=True).add(ell(.12,.08,.17), ST, (.29,.73,.08), mir=True)
    p.add(ell(.29,.27,.28), ST, (0,1.72,.26)).add(box(.17,.09,.14,.05), ST, (0,1.66,.52)).add(box(.14,.04,.12,.03), ST, (0,1.50,.47), k=.03).add(ell(.07,.05,.05), ST, (.11,1.83,.48), mir=True, k=.03).add(ell(.09,.10,.04), ST, (.24,1.93,.20), (0,0,-30), mir=True, k=.03)
    for i in range(16): a = .5 + i*(5.3/15); p.add(sphere(.105), STD, (np.sin(a)*.33,1.70+np.cos(a)*.30,.06), k=.02)
    for i in range(9): a = -1.2+i*.3; p.add(sphere(.085), STD, (np.sin(a)*.27,1.42-.02*np.cos(a),.24+np.cos(a)*.12), k=.02)
    p.add(cap((0,.95,-.48),(0,1.45,-.62),.13,.17), ST).add(sphere(.15), STD, (0,1.62,-.58), k=.04).add(sphere(.12), STD, (.11,1.5,-.62), mir=True, k=.04); p.sub(box(.12,.028,.2,.01), (0,1.575,.60), k=.02); p.post = flicken(8, .012); p.paint(lambda q: .8-q[...,1]-noise(q,4)*.45, '#6d8a4a', soft=.3, a=.5); return [p]
@ding(.022, 0)
def kohlebecken():
    b = Part(k=.03, m='metall', mott=.1).add(cyl(.22,.05,.02), '#3a3436', (0,.05,0)).add(cyl(.06,.34,.02), '#3a3436', (0,.40,0)).add(lambda q: np.maximum(np.abs(ell(.44,.36,.44)(q-np.array([0,1.02,0])))-.03, q[...,1]-1.02), '#3a3436').add(torus(.44,.035), GO, (0,1.02,0), k=0)
    [b.add(cap((np.sin(a)*.43,1.0,np.cos(a)*.43),(np.sin(a)*.54,1.22,np.cos(a)*.54),.035,.012), '#3a3436') for a in np.arange(6)*np.pi/3]; g = Part(k=.02, m='glut', mott=.35); r = np.random.default_rng(1); [g.add(box(.09,.07,.08,.03), ('#ff7a1a','#ff4a0a','#ffb52e')[i % 3], (r.uniform(-.27,.27),.96+r.uniform(0,.07),r.uniform(-.27,.27)), tuple(r.uniform(0,90,3))) for i in range(18)]; return [b, g]
@ding(.026, 0)
def eiskristall():
    r = np.random.default_rng(3); p = Part(k=.012, m='eis', mott=.05)
    for i in range(11): a = i*2.4; d = .10+.055*i; h = 2.5-.18*i+r.uniform(-.2,.2); w = .30-.014*i; t = 7+3.4*i; p.add(gem(w,h), '#8fd0f0', (np.sin(a)*d,-.05,np.cos(a)*d), (t*np.cos(a),0,-t*np.sin(a)), top=('#e8f9ff',.2,2.2))
    s = Part(k=.1, m='matt', vox=.035).add(ell(1.05,.22,1.0), '#f4f8ff', (0,0,0)).add(ell(.5,.25,.4), '#f4f8ff', (.6,.0,.4)); return [p, s]
@ding(.03)
def schneekugel():
    p = Part(k=.05, m='matt', mott=.02).add(sphere(1.0), '#f3f7ff'); r = np.random.default_rng(4)
    for i in range(26): v = r.normal(size=3); v /= np.linalg.norm(v); p.add(sphere(r.uniform(.12,.3)), '#e6eefb', v*.92, k=.12)
    p.post = flicken(6, .035); s = Part(k=.0, m='stein'); [s.add(box(.12,.10,.09,.03), '#5b6270', v/np.linalg.norm(v)*1.0, tuple(r.uniform(0,90,3))) for v in r.normal(size=(9,3))]; return [p, s]
@ding(.05)
def hammer():
    """Arm entlang +X, Drehpunkt im Ursprung"""
    a = Part(k=.03, m='metall', mott=.12).add(box(3.6,.11,.13,.04), '#55504f', (3.5,0,0)).add(box(3.4,.05,.17,.02), '#332e2f', (3.5,0,0)); [a.add(cyl(.17,.20,.03), '#8a6a35', (x,0,0), (0,0,90), k=0, m='gold') for x in (1.0,2.6,4.2)]
    h = Part(k=.02, m='metall', mott=.15).add(box(.62,.52,.80,.10), '#4a4546', (6.3,.05,0)).add(box(.68,.58,.13,.05), '#6d6462', (6.3,.05,.72)).add(box(.68,.58,.13,.05), '#6d6462', (6.3,.05,-.72)); h.post = flicken(5, .02)
    g = Part(k=0, m='glut', mott=.2).add(box(.50,.42,.03,.02), '#ff6a14', (6.3,.05,.85)).add(box(.50,.42,.03,.02), '#ff6a14', (6.3,.05,-.85)); [g.add(box(.02,.38,.10,.01), '#ff8a2a', (6.3+sx*.63,.05,z)) for sx in (1,-1) for z in (-.3,0,.3)]; return [a, h, g]
@ding(.03, 0)
def drehkopf():
    p = Part(k=.03, m='metall', mott=.12).add(cyl(.55,.10,.04), '#4a4546', (0,.10,0)).add(cyl(.34,.42,.05,.26), '#5c5655', (0,.55,0)).add(cyl(.40,.13,.04), '#8a6a35', (0,.80,0), m='gold').add(sphere(.27), '#4a4546', (0,1.08,0)); g = Part(k=0, m='glut').add(torus(.345,.03), '#ff6a14', (0,.40,0)).add(sphere(.10), '#ffb04a', (0,1.34,0)); return [p, g]
@ding(.05, 0)
def basalt():
    r = np.random.default_rng(6); p = Part(k=0, m='stein', mott=.12)
    for i in range(15):
        a = i*2.4; d = .30*np.sqrt(i)*1.02; h = max(.5, 3.4-.62*d*2+r.uniform(-.5,.5)); p.add(lambda q, h=h: np.maximum(np.maximum(np.abs(q[...,0])*.866+np.abs(q[...,2])*.5, np.abs(q[...,2]))-.30, np.abs(q[...,1])-h), '#3d3639', (np.sin(a)*d,0,np.cos(a)*d), (r.uniform(-3,3),r.uniform(-9,9),r.uniform(-3,3)))
    p.post = flicken(6, .02); p.paint(lambda q: q[...,1]*.5-.16+noise(q,3)*.25, '#ff5a10', m='glut', soft=.2, a=.7); return [p]
@ding(.03, 0)
def gongsaeule():
    s = Part(k=.02, m='stein', mott=.1).add(cyl(.56,.10,.04), STD, (0,.10,0)).add(cyl(.48,.05,.02), GO, (0,.24,0), m='gold'); p = Part(k=0, m='gold', mott=.05).add(lambda q: np.maximum(np.hypot(q[...,0], q[...,2])-(.40+.045*np.cos(q[...,1]*0)+.03*np.abs(np.sin(q[...,1]*7))), np.abs(q[...,1]-.95)-.68), '#c98a2c')
    p.paint(lambda q: np.abs(q[...,1]-.95)-.22, RO, m='lack', soft=.02); n = Part(k=0, m='gold'); [n.add(sphere(.055), GO, (np.sin(a)*.42,y,np.cos(a)*.42)) for y in (.55,1.35) for a in np.arange(12)*np.pi/6]; k = Part(k=.03, m='gold').add(ell(.46,.13,.46), GO, (0,1.68,0)).add(sphere(.13), GO, (0,1.86,0)); return [s, p, n, k]
@ding(.11, 0)
def leuchtturm():
    t = Part(k=.1, m='haut', mott=.06).add(cyl(1.5,4.2,.1,1.0), '#f0ece2', (0,4.4,0)); t.paint(lambda q: np.abs((q[...,1]*.36) % 1 - .5)-.25, '#b52a24', soft=.05); f = Part(k=.4, m='stein', mott=.12, vox=.16); r = np.random.default_rng(2); [f.add(ell(*r.uniform(1.1,2.1,3)), '#5b5a58', (np.sin(a)*1.9,.1,np.cos(a)*1.9)) for a in np.arange(9)*.698]; f.post = flicken(2.2, .16)
    g = Part(k=0, m='metall').add(cyl(1.45,.09,.04), '#2b2e36', (0,8.6,0)).add(cyl(1.0,.10,.04), '#2b2e36', (0,10.2,0)).add(lambda q: np.maximum(np.hypot(q[...,0],q[...,2])-(1.15*np.clip(1-(q[...,1]-10.3)/1.1,0,1)), np.abs(q[...,1]-10.8)-.55)*.7, '#a3221d'); [g.add(cap((np.sin(a)*1.35,8.6,np.cos(a)*1.35),(np.sin(a)*1.35,9.3,np.cos(a)*1.35),.045,.045), '#2b2e36').add(cap((np.sin(a)*.86,8.7,np.cos(a)*.86),(np.sin(a)*.86,10.2,np.cos(a)*.86),.05,.05), '#2b2e36') for a in np.arange(10)*.6283]; g.add(torus(1.35,.05), '#2b2e36', (0,9.3,0)); l = Part(k=0, m='glut').add(ell(.55,.65,.55), '#ffe2a0', (0,9.4,0)); return [t, f, g, l]
@ding(.04, 0)
def koralle():
    r = np.random.default_rng(8); p = Part(k=.08, m='haut', mott=.15)
    def ast(a, b, w, t): 
        p.add(cap(a, b, w, w*.72), '#e8604f', top=('#ffc0a0',.8,2.4))
        if t: [ast(b, b+(np.array([r.uniform(-.55,.55),r.uniform(.4,.75),r.uniform(-.55,.55)])*(.55+.2*t)), w*.7, t-1) for _ in range(2)]
    for a in range(4): v = np.array([np.sin(a*1.6)*.25,0,np.cos(a*1.6)*.25]); ast(v, v*1.9+np.array([0,.7,0]), .17, 3)
    f = Part(k=.2, m='stein', vox=.06).add(ell(.9,.3,.8), '#6a6660', (0,0,0)).add(ell(.5,.35,.5), '#6a6660', (.5,0,.3)); f.post = flicken(5, .05); return [p, f]
@ding(.03, 0)
def spule():
    b = Part(k=.02, m='metall', mott=.05).add(cyl(.62,.13,.05), '#2a2f3d', (0,.13,0)).add(cyl(.44,.10,.04), '#454c5e', (0,.34,0)).add(cyl(.12,1.0,.03), '#2a2f3d', (0,1.4,0)); c = Part(k=0, m='metall').add(lambda q: np.maximum(np.hypot(np.hypot(q[...,0],q[...,2])-.29, ((q[...,1]*7+np.arctan2(q[...,0],q[...,2])/6.2832) % 1 - .5)/7)-.052, np.abs(q[...,1]-1.3)-.80)*.8, '#d9742c')
    k = Part(k=.03, m='metall').add(torus(.42,.17), '#c4ccda', (0,2.35,0)).add(sphere(.3), '#c4ccda', (0,2.42,0)); n = Part(k=0, m='neon').add(torus(.63,.03), '#22e0ff', (0,.20,0)).add(torus(.46,.03), '#ff2fa0', (0,.45,0)).add(sphere(.09), '#c8f6ff', (0,2.80,0)); return [b, c, k, n]
@ding(.05, 0)
def dachkasten():
    p = Part(k=0, m='metall', mott=.08).add(box(1.3,.75,.9,.05), '#59606e', (0,.80,0)).add(box(1.4,.06,1.0,.03), '#3a404c', (0,1.58,0)); p.add(cyl(.55,.10,.03), '#2a2e38', (0,1.70,0)); [p.add(box(.5,.02,.07,.01), '#8e97a8', (0,1.80,0), (0,a,0)) for a in (0,60,120)]; p.paint(lambda q: np.maximum(np.abs((q[...,1]*9) % 1 - .5)-.18, np.abs(q[...,1]-.8)-.55), '#23272f', soft=.04); [p.add(box(.10,.09,.10,.01), '#2a2e38', (sx*1.1,.07,sz*.7)) for sx in (1,-1) for sz in (1,-1)]; n = Part(k=0, m='neon', vox=.03).add(box(1.32,.02,.92,.01), '#22e0ff', (0,.14,0)); return [p, n]
@ding(.028, 0)
def sternkristall():
    r = np.random.default_rng(13); p = Part(k=.012, m='eis', mott=.06)
    for i in range(9): a = i*2.4; d = .09+.06*i; h = 2.3-.2*i; t = 9+4*i; p.add(gem(.25-.012*i,h), ('#7a4bd8','#5a7bf0','#c46be8')[i % 3], (np.sin(a)*d,-.05,np.cos(a)*d), (t*np.cos(a),0,-t*np.sin(a)), top=('#ffe6ff',.5,2.3))
    p.paint(lambda q: .5-q[...,1]+noise(q,6)*.3, '#b48bff', m='neon', soft=.5, a=.5); f = Part(k=.15, m='stein', vox=.045).add(ell(.95,.26,.9), '#4a4468', (0,0,0)); f.post = flicken(5,.05); return [p, f]
@ding(.04, 0)
def saeule():
    p = Part(k=.02, m='stein', mott=.06).add(box(.62,.12,.62,.04), '#e5dfef', (0,.12,0)).add(cyl(.52,.10,.05), '#e5dfef', (0,.32,0)).add(lambda q: np.maximum(np.hypot(q[...,0],q[...,2])-(.42-.03*q[...,1]*.4)+.028*np.abs(np.sin(np.arctan2(q[...,0],q[...,2])*8)), np.maximum(-q[...,1]+.38, q[...,1]-3.5-.35*noise(q*np.array([1,0,1]),3.3)))*.8, '#e5dfef'); p.post = flicken(7,.008); g = Part(k=0, m='gold').add(torus(.45,.045), GO, (0,.46,0)); r = Part(k=0, m='neon').add(torus(.41,.022), '#b48bff', (0,2.9,0)); return [p, g, r]
@ding(.06, 0)
def thron():
    p = Part(k=.03, m='stein', mott=.05).add(box(2.2,.25,1.7,.06), '#d8d0ea', (0,.25,.2)).add(box(1.7,.25,1.3,.06), '#d8d0ea', (0,.70,0)).add(box(1.1,.45,.8,.08), '#d8d0ea', (0,1.3,0)).add(box(1.15,2.0,.22,.10), '#d8d0ea', (0,2.9,-.75)).add(box(.24,.42,.75,.08), '#d8d0ea', (1.05,1.95,0), mir=True); s = Part(k=0, m='stoffx').add(box(.88,.12,.62,.08), '#5a1f8a', (0,1.80,.05)).add(box(.80,1.2,.08,.06), '#5a1f8a', (0,3.05,-.52)); g = Part(k=.02, m='gold', vox=.045).add(star(.75,.45,.09,.03), GO, (0,5.3,-.75)).add(sphere(.24), GO, (1.05,2.5,.7), mir=True).add(cap((1.1,3.2,-.75),(1.35,5.0,-.75),.11,.03), GO, mir=True).add(cap((.7,4.6,-.75),(.85,5.7,-.75),.09,.03), GO, mir=True); return [p, s, g]
@ding(.05)
def felsinsel():
    p = Part(k=.35, m='stein', mott=.12, vox=.07); r = np.random.default_rng(21); p.add(ell(2.2,.55,2.0), '#5a5480', (0,0,0)); [p.add(cap((r.uniform(-1.2,1.2),-.2,r.uniform(-1.1,1.1)),(r.uniform(-.6,.6),r.uniform(-3.2,-1.6),r.uniform(-.5,.5)),r.uniform(.5,.85),.10), '#443f66') for _ in range(8)]; p.post = flicken(2.6,.11); p.paint(lambda q: .30-q[...,1]+noise(q,2.5)*.12, '#7f78b8', soft=.15, a=.8) ; return [p]
@ding(.075)
def ringplanet():
    p = Part(k=0, m='haut', mott=.05).add(sphere(3.0), '#d98a5c'); p.paint(lambda q: np.sin(q[...,1]*4.2+noise(q,1.1)*1.1)*.3, '#f3cf9a', soft=.5).paint(lambda q: np.sin(q[...,1]*7.7+1+noise(q,1.6)*.9)*.3+.12, '#a8503c', soft=.4, a=.7); r = Part(k=0, m='matt', mott=.02).add(lambda q: np.maximum(np.abs(q[...,1])-.05, np.maximum(3.9-np.hypot(q[...,0],q[...,2]), np.hypot(q[...,0],q[...,2])-6.2)), '#e8d3b0'); r.paint(lambda q: np.abs((np.hypot(q[...,0],q[...,2])*1.4) % 1-.5)-.2, '#8d6b58', soft=.15); return [p, r]
# --- Gaben ---
@ding(.016)
def pu_mega():
    p = Part(k=.06, m='haut', mott=.02).add(lambda q: np.hypot(np.maximum(np.maximum(np.abs(q[...,0])*.866+q[...,1]*.5, -q[...,1])-.20,0), np.maximum(np.abs(q[...,2])-.08,0))-.13, '#fdfaf2'); p.post = lambda q: noise(q, 60)*.008; n = Part(k=0, m='stoffx').add(lambda q: np.maximum(np.abs(p.d(q)-.008)-.010, np.maximum(np.abs(q[...,0])-.12, q[...,1]+.03)), '#16241a'); g = Part(k=0, m='auge', vox=.01).add(sphere(.022), '#1a1013', (.07,.09,.205), mir=True).add(ell(.04,.022,.02), '#e0606a', (0,.045,.208)); return [p, n, g]
@ding(.016)
def pu_turbo(): 
    z = np.array([[.06,.36],[-.20,-.02],[-.02,-.02],[-.08,-.38],[.20,.06],[.03,.06]]); 
    def f(q):
        x = q[...,:2]; d = None; s = np.zeros(x.shape[:-1], int)
        for i in range(6): a, b = z[i], z[(i+1) % 6]; e = b-a; w = x-a; t = np.clip((w@e)/(e@e),0,1); u = ln(w-t[...,None]*e); d = u if d is None else np.minimum(d,u); c = (a[1] > x[...,1]) != (b[1] > x[...,1]); c &= x[...,0] < (b[0]-a[0])*(x[...,1]-a[1])/(b[1]-a[1]+1e-9)+a[0]; s += c
        d = np.where(s % 2 == 1, -d, d)+.02; h = np.abs(q[...,2])-.05; return np.minimum(np.maximum(d,h),0)+np.hypot(np.maximum(d,0),np.maximum(h,0))-.045
    return [Part(k=0, m='neon', mott=0).add(f, '#ffd21f', top=('#fff3a0',-.2,.4))]
@ding(.017)
def pu_schild():
    f = lambda q: np.maximum(np.maximum(np.abs(q[...,0])-.28*np.clip(1-np.clip(-q[...,1]-.02,0,1)**2*7.5,0,1), np.maximum(q[...,1]-.27+.10*np.abs(q[...,0]), -q[...,1]-.36)), np.abs(q[...,2]+q[...,0]**2*.5)-.045)*.75-.02
    p = Part(k=0, m='metall').add(f, '#3c78e8'); r = Part(k=0, m='gold').add(lambda q: np.maximum(np.abs(f(q)*1.0+.03)-.034, -q[...,2]-.5*q[...,0]**2-.02)-.0, GO); r.pr = [(lambda q: np.maximum(np.maximum(f(q)-.012, -(f(q*np.array([1.22,1.22,1]))-.0)), np.abs(q[...,2]+q[...,0]**2*.5)-.085), hexc(GO), 0, 0, MAT['gold'], None)]; s = Part(k=0, m='gold').add(star(.14,.46,.03,.012), GO, (0,.04,.07)); return [p, r, s]
@ding(.016)
def pu_welle():
    p = Part(k=0, m='lack', mott=.03).add(sphere(.27), '#23222c', (0,-.03,0)); g = Part(k=0, m='gold').add(cyl(.09,.05,.015), GO, (.0,.25,0)).add(torus(.275,.022), GO, (0,-.03,0), (0,0,20)); l = Part(k=.01, m='seil').add(cap((0,.28,0),(.05,.38,0),.02,.02), '#d9c39a').add(cap((.05,.38,0),(.13,.42,0),.02,.018), '#d9c39a'); f = Part(k=0, m='glut').add(sphere(.045), '#ffb52e', (.15,.43,0)); return [p, g, l, f]
@ding(.0125)
def krone():
    p = Part(k=.02, m='gold', mott=.02).add(lambda q: np.maximum(np.abs(np.hypot(q[...,0],q[...,2])-.34-.10*(q[...,1]))-.018, np.maximum(-q[...,1]-.16, q[...,1]+.02-.24*np.abs(np.cos(np.arctan2(q[...,0],q[...,2])*3))**1.6)), '#ffc940').add(torus(.33,.034), '#ffc940', (0,-.16,0)).add(torus(.345,.022), '#ffc940', (0,-.04,0)); e = Part(k=0, m='auge', mott=0)
    for i in range(6): a = i*np.pi/3; p.add(sphere(.042), '#ffc940', (np.sin(a)*.365,.26,np.cos(a)*.365), k=.01); e.add(ell(.042,.05,.03), ('#ff2b5e','#27c7ff','#5be36a')[i % 3], (np.sin(a)*.355,-.10,np.cos(a)*.355), (0,np.degrees(a),0)).add(ell(.026,.042,.02), '#fff4d0', (np.sin(a)*.362,.07,np.cos(a)*.362), (0,np.degrees(a),0))
    return [p, e]
@ding(.02)
def splitter():
    r = np.random.default_rng(3); p = Part(k=.0, m='gold', mott=.04).add(gem(.13,.62), '#ffc940', (0,-.1,0)).add(gem(.08,.34), '#ffe08a', (.10,-.1,.03), (0,0,-24)).add(gem(.07,.28), '#ffb52e', (-.09,-.1,0), (0,0,26)).add(gem(.10,.25), '#ffc940', (0,-.05,0), (180,0,0)); return [p]
