"""Die sechs Funkrenner-Helden: eigene Figuren, ein gemeinsames Skelett (22 Knochen), Bewegungen rechnet js/figur.js."""
from sdf import *
B = {n: i for i, n in enumerate('hips spine chest head armL foreL handL armR foreR handR legL shinL footL legR shinR footR earL earR tail1 tail2 tail3 back'.split())}
POS = [(0,.6,0),(0,.72,0),(0,.86,0),(0,1.03,0),(.17,.93,0),(.35,.81,-.01),(.51,.68,0),(-.17,.93,0),(-.35,.81,-.01),(-.51,.68,0),(.1,.57,0),(.115,.34,.01),(.12,.13,-.01),(-.1,.57,0),(-.115,.34,.01),(-.12,.13,-.01),(.17,1.5,0),(-.17,1.5,0),(0,.6,-.15),(0,.66,-.4),(0,.8,-.62),(0,1.24,-.22)]
PAR = [-1,0,1,2,2,4,5,2,7,8,0,10,11,0,13,14,3,3,0,18,19,3]
BM = np.arange(22, dtype=np.uint8)
for a, b in (('arm',)*2, ('fore',)*2, ('hand',)*2, ('leg',)*2, ('shin',)*2, ('foot',)*2, ('ear',)*2): BM[B[a+'L']], BM[B[a+'R']] = B[a+'R'], B[a+'L']
def chain(names, soft=.05):
    """Weiche Gewichte entlang einer Knochenkette"""
    ids = [B[n] for n in names]; P = np.array([POS[i] for i in ids], F)
    def f(v):
        n = len(v); W = np.zeros((n, 4), F); I = np.zeros((n, 4), np.uint8); W[:, 0] = 1; I[:, 0] = ids[0]
        for k in range(1, len(ids)):
            d = P[k] - P[k-1]; d = d / np.linalg.norm(d); t = np.clip(((v - P[k]) @ d) / soft * .5 + .5, 0, 1); t = t * t * (3 - 2 * t)
            W[:, :k] *= (1 - t)[:, None]; W[:, k] = t; I[:, k] = ids[k]
        return I, W
    return f
def fur(a, b=None, y0=.3, y1=1.6, n=.05):
    a = hexc(a); b = hexc(b) if b else a
    return lambda v, N: (a + (b - a) * np.clip((v[:, 1:2] - y0) / (y1 - y0), 0, 1)) * (1 + n * noise(v, 14, 2)[:, None])
def pick(base, rules):
    """Farbe je Bereich: rules = [(maske(v,n), farbe)]"""
    def f(v, N):
        c = base(v, N) if callable(base) else np.tile(hexc(base), (len(v), 1))
        for m, col in rules: k = m(v, N); c[k] = hexc(col)
        return c
    return f

def gross(f, c, s): c = V(*c); return lambda p: f(((p - c) / s + c).astype(F)) * s

def held(o):
    fell, fell2, creme = o['fell'], o.get('fell2', o['fell']), o['creme']; P = []; two = lambda m: P.extend([m, mirror(m, BM)]); w = o.get('w', 1.0); hx, hy, hz = o.get('kopf', (.35, .32, .32)); hc = (0, 1.3, .02); FU = (.82, 0, 0)
    # ---- Rumpf
    torso = su(.12, ell((0, .62, 0), (.185*w, .17, .165*w)), ell((0, .83, 0), (.165*w, .19, .14*w)), cap((0, .95, 0), (0, 1.06, .01), .08))
    P.append(part(torso, fur(fell2, fell), FU, 1500, 64, aos=.2, bone=chain(['hips', 'spine', 'chest'], .1)))
    bauch = inter(off(torso, .008), ell((0, .74, .2), (.13*w, .24, .16)))
    if o.get('bauch', 1): P.append(part(bauch, creme, FU, 500, 60, aok=0, bone=chain(['hips', 'spine', 'chest'], .1)))
    # Kleidung
    if 'jacke' in o:
        j, s = o['jacke'], o.get('saum', '#ffffff'); oben = lambda p: np.maximum(.70 - p[..., 1], p[..., 1] - 1.0); offen = lambda p: .055 + (p[..., 1] - .7) * .1 - np.abs(p[..., 0]) - np.where(p[..., 2] > 0, 0, 9)
        jk = lambda p: np.maximum(np.maximum(np.abs(torso(p) - .012) - .016, oben(p)), offen(p)); P.append(part(jk, fur(j, j, n=.03), (.6, 0, 0), 2200, 90, aos=.12, bone=chain(['hips', 'spine', 'chest'], .1)))
        P.append(part(lambda p: np.maximum(np.abs(torso(p) - .016) - .02, np.abs(p[..., 1] - .705) - .016), s, (.5, 0, 0), 500, 70, aok=.4, bone=chain(['hips', 'spine', 'chest'], .1)))
        if o.get('leucht'): P.append(part(lambda p: np.maximum(np.abs(torso(p) - .034) - .006, np.abs(p[..., 1] - .84) - .012), o['leucht'], (.4, 0, .9), 400, 70, aok=0, bone=chain(['hips', 'spine', 'chest'], .1)))
    if 'gurt' in o: P.append(part(lambda p: np.maximum(np.abs(torso(p) - .02) - .014, np.abs(p @ V(.62, .78, 0) - .62) - .022), o['gurt'], (.55, 0, 0), 500, 70, aok=.4, bone=chain(['hips', 'spine', 'chest'], .1)))
    if 'hose' in o: P.append(part(inter(off(torso, .014), plane((0, 1, 0), .64)), fur(o['hose'], n=.03), (.75, 0, 0), 700, 60, aos=.15, bone=chain(['hips', 'spine'], .1))); two(part(inter(cap((.1, .58, 0), (.116, .38, .01), .112 * w, .1), lambda p: .4 - p[..., 1]), fur(o['hose'], n=.03), (.75, 0, 0), 300, 48, aos=.15, bone=chain(['legL', 'shinL'], .05)))
    if 'schal' in o:
        P.append(part(su(.03, tor((0, 1.02, 0), .135, .052, rot(8), .8), tor((0, .98, .01), .15, .04, rot(-6), .8)), fur(o['schal'], n=.12), (.85, 0, 0), 900, 64, aos=.1, bone=B['chest']))
        for dx, l in ((.05, .0), (-.05, .08)): P.append(part(box((dx, .93 - l, -.23 - l * .6), (.045, .16, .012), .012, rot(28, dx * 200)), fur(o['schal'], n=.12), (.85, 0, 0), 180, 40, aos=.1, bone=chain(['chest'], .1)))
    # ---- Arme, Handschuhe, Beine, Schuhe (links gebaut, rechts gespiegelt)
    arm = path([POS[4], POS[5], POS[6]], [.056, .046, .045], .02); two(part(su(.04, arm, ell((.15, .92, 0), .062)), fur(o.get('aermel', fell)), (.75, 0, 0), 600, 60, aos=.12, bone=chain(['armL', 'foreL', 'handL'], .07)))
    G = o.get('hand', '#ffffff'); a = V(.17, -.14, 0) / np.linalg.norm(V(.17, -.14, 0)); hp = V(*POS[6]) + a * .055; fi = []
    for k, z in enumerate((-.045, 0, .045)): st = hp + a * .03 + V(0, 0, z); fi.append(cap(st, st + a * .075 + V(-.012, -.02, z * .2), .03, .026))
    hand = su(.03, ell(hp, (.066, .062, .07), rot(0, 0, -39)), *fi, cap(hp + V(0, .0, .05), hp + a * .035 + V(.012, .03, .105), .027, .024)); hand = gross(hand, POS[6], 1.28); two(part(hand, G, (.6, 0, 0), 900, 64, aos=.08, bone=B['handL']))
    R = rot(0, 0, -39 + 90); two(part(tor(V(*POS[6]) + a * .008, .05, .02, R), o.get('hand2', G), (.5, 0, o.get('handL', 0)), 260, 44, aok=0, bone=B['handL']))
    bein = path([POS[10], POS[11], (.12, .12, -.01)], [.088*w, .066, .056], .02); two(part(bein, fur(o.get('beine', fell2)), (.8, 0, 0), 500, 56, aos=.12, bone=chain(['legL', 'shinL', 'footL'], .07)))
    S, S2, So = o.get('schuh', '#e8462e'), o.get('schuh2', '#ffffff'), o.get('sohle', '#f7f3e8'); ground = lambda p: .035 - p[..., 1]
    schuh = sub(su(.07, cap((.12, .1, -.07), (.13, .085, .12), .09, .095), ell((.132, .08, .19), (.105, .085, .11)), cap((.12, .12, -.02), (.12, .19, -.03), .075, .08)), plane((0, 1, 0), .04)); schuh = gross(schuh, (.115, .04, -.02), 1.16); two(part(schuh, fur(S, n=.02), (.35, 0, 0), 1000, 70, aos=.08, bone=B['footL']))
    two(part(sub(inter(off(schuh, .016), plane((0, 1, 0), .062)), plane((0, 1, 0), .0)), So, (.6, 0, 0), 500, 64, aok=0, bone=B['footL']))
    two(part(lambda p: np.maximum(np.abs(schuh(p) - .004) - .008, np.abs(p @ V(0, .55, .83) - .125) - .026), S2, (.4, 0, 0), 420, 64, aok=0, bone=B['footL'])); two(part(tor((.12, .2, -.03), .075, .024, None, .9), S2, (.6, 0, 0), 260, 44, aok=0, bone=chain(['shinL', 'footL'], .06)))
    if o.get('duese'): two(part(su(.01, *[cap((.12 + .092 * np.sign(x), .09, z), (.12 + .1 * np.sign(x), .1, z - .06), .014) for x in (-1, 1) for z in (-.02, .06)]), o['duese'], (.3, 0, 1), 260, 60, aok=0, bone=B['footL']))
    # ---- Kopf
    kopf = su(.1, ell(hc, (hx, hy, hz)), mir(ell((.15, 1.2, .1), (.16, .14, .16)))); H = B['head']
    if o.get('kopfform'): kopf = o['kopfform'](kopf)
    P.append(part(kopf, o.get('kopffarbe') or fur(fell2, fell, 1.0, 1.6), FU, 2600, 84, aos=.15, bone=H))
    face = o.get('gesicht')
    if face: P.append(part(inter(off(kopf, .007), face), creme, FU, 900, 80, aok=0, bone=H))
    mx, my, mz = o.get('schnauze', (.15, .1, .13)); mc = V(0, 1.19, .27 + o.get('sv', 0)); sm = su(.07, ell(mc, (mx, my, mz)), mir(ell(mc + V(.055, -.005, .03), (.085, .07, .085)))); mund = [(x, 1.165 - .035 * (1 - (x / .085) ** 2) , float(mc[2] + mz * (1 - (x / (mx * 1.15)) ** 2) ** .5 + .012)) for x in np.linspace(-.085, .085, 7)]
    if o.get('schnauzeAn', 1):
        P.append(part(sub(sm, path(mund, .009)), creme, FU, 1300, 80, aos=.07, bone=H)); P.append(part(path(mund, .007), '#4a1f22', (.6, 0, 0), 160, 60, aok=0, bone=H))
        nz = float(mc[2] + mz + .012); P.append(part(su(.03, ell((0, 1.245, nz), (.045, .03, .03)), ell((0, 1.225, nz), (.02, .025, .025))), o.get('nase', '#1b1418'), (.18, 0, 0), 300, 48, aok=0, bone=H))
    # Augen: Weiß, Iris, Pupille, Glanz, Lid
    ex, ey, ez = .13, 1.375, o.get('az', .268); er = (.103, .142, .066); T = rot(-6, 17, -5); iris = o.get('iris', '#19b98a')
    auge = ell((ex, ey, ez), er, T); two(part(auge, '#fdfdfb', (.12, 0, .06), 420, 48, aok=0, bone=H)); d = T @ V(0, 0, 1); c0 = V(ex, ey - .008, ez) + d * .034; two(part(ell(c0, (.066, .092, .036), T), pick(iris, [(lambda v, N: (v[:, 1] < ey - .03), o.get('iris2', iris))]), (.1, 0, .08), 300, 44, aok=0, bone=H))
    two(part(ell(c0 + d * .015, (.037, .058, .026), T), '#0a0a12', (.08, 0, 0), 220, 40, aok=0, bone=H)); P.append(part(ell(c0 + d * .038 + V(.022, .04, 0), .0175), '#ffffff', (.1, 0, 1), 80, 24, aok=0, bone=H)); P.append(part(ell((c0 + d * .038) * V(-1, 1, 1) + V(.022, .04, 0), .0175), '#ffffff', (.1, 0, 1), 80, 24, aok=0, bone=H))
    ln_ = o.get('lid', 14); n = rot(0, 0, ln_) @ V(0, 1, 0); two(part(inter(ell((ex, ey, ez), (er[0] + .012, er[1] + .012, er[2] + .016), T), lambda p: -(p @ n - float(V(ex, ey + o.get('lidh', .058) + .022, 0) @ n))), fur(o.get('lidf', fell)), FU, 260, 50, aok=.3, bone=H))
    if o.get('brauen'): two(part(cap((.05, 1.525, .285), (.2, 1.565, .215), .017, .011), o['brauen'], (.8, 0, 0), 120, 40, aok=0, bone=H))
    for f in o.get('extra', []): f(P, two, o, kopf, torso)
    m = join(*P); m.v = m.v.astype(F); return m
# ---------- Zubehör ----------
def ohr(pts, rs, col, innen=None, flach=.45, spitze=None, tris=500):
    def f(P, two, o, kopf, torso):
        g = path(pts, rs, .03); c = V(*pts[0]); fl = lambda p: g(np.stack([p[..., 0], p[..., 1], (p[..., 2] - c[2]) / flach + c[2]], -1)) * flach
        base = fur(col); two(part(fl, pick(base, [(lambda v, N: v[:, 1] > spitze[0], spitze[1])]) if spitze else base, (.85, 0, 0), tris, 64, aos=.1, bone=B['earL']))
        if innen: two(part(inter(off(move(fl, (0, -.01, .028), None, .8) if False else (lambda p: fl(p + V(0, .012, -.03)) + .022), 0), off(fl, .012)), innen, (.8, 0, 0), 260, 60, aok=0, bone=B['earL']))
    return f
def schweif(pts, rs, col, ende=None, ab=.62):
    def f(P, two, o, kopf, torso):
        g = path(pts, rs, .05); fc = fur(col); L = V(*pts[-1]) - V(*pts[0])
        P.append(part(dis(g, .012, 9), pick(fc, [(lambda v, N: ((v - V(*pts[0])) @ L) / (L @ L) + .05 * noise(v, 12) > ab, ende)]) if ende else fc, (.88, 0, 0), 1500, 72, aos=.15, bone=chain(['tail1', 'tail2', 'tail3'], .14)))
    return f
def stacheln(P, two, o, kopf, torso):
    """Zischs Stacheln: drei Reihen gebogener Dornen mit glühenden Spitzen"""
    rs = np.random.RandomState(3); A, Bc, Gl = hexc('#3a2350'), hexc('#6d3a86'), hexc('#ffc23c')
    def dorn(b, d, l, r, up=.25, br=B['back']):
        b = V(*b); d = V(*d); d /= np.linalg.norm(d); m = b + d * l * .55; e = b + d * l + V(0, up * l, 0); g = path([b, m, (m + e) / 2 + V(0, up * l * .04, 0), e], [r * 1.12, r * .7, r * .4, r * .04], .05)
        def c(v, N):
            t = np.clip(((v - b) @ (e - b)) / float((e - b) @ (e - b)), 0, 1)[:, None]; k = np.clip((t - .72) / .1, 0, 1); return (A + (Bc - A) * t) * (1 - k) + Gl * k
        def mt(v, N):
            t = np.clip(((v - b) @ (e - b)) / float((e - b) @ (e - b)), 0, 1); k = np.clip((t - .72) / .14, 0, 1); return np.stack([.55 - .2 * k, 0 * k, k * .85], -1)
        return part(g, c, mt, 260, 50, aos=.1, bone=chain(['head', 'back'], .2) if br == B['back'] else br)
    P.append(dorn((0, 1.52, -.02), (0, .75, -.75), .42, .105)); P.append(dorn((0, 1.38, -.18), (0, .18, -1), .54, .125)); P.append(dorn((0, 1.2, -.2), (0, -.3, -1), .46, .11, .3))
    two(dorn((.15, 1.5, -.05), (.4, .62, -.8), .4, .095)); two(dorn((.18, 1.36, -.14), (.42, .1, -1), .5, .11)); two(dorn((.27, 1.42, -.02), (.75, .4, -.75), .36, .085)); two(dorn((.15, 1.2, -.16), (.42, -.32, -1), .42, .1, .3)); two(dorn((.29, 1.26, -.05), (.8, -.12, -.8), .34, .085, .3))
    P.append(dorn((0, .92, -.1), (0, .1, -1), .26, .075, .3, B['chest'])); two(dorn((.07, .8, -.12), (.2, -.1, -1), .22, .062, .3, B['spine']))
def schopf(P, two, o, kopf, torso):
    for a in ((0, 1.6, .12, 0), (.07, 1.6, .08, 14), (-.06, 1.59, .1, -12)): P.append(part(path([(a[0], a[1] - .05, a[2]), (a[0] * 1.6, a[1] + .07, a[2] + .02), (a[0] * 2.2, a[1] + .11, a[2] + .1)], [.045, .032, .006], .02), o.get('schopf', o['fell']), (.8, 0, 0), 120, 40, aok=.4, bone=B['head']))
def brille(col, glas, y=1.585, z=.14):
    def f(P, two, o, kopf, torso):
        R = rot(58, 14, 0); two(part(tor((.115, y, z), .083, .026, R), col, (.25, .8, 0), 420, 56, aok=0, bone=B['head'])); two(part(ell((.115, y, z), (.08, .024, .08), R), glas, (.05, .3, .35), 220, 44, aok=0, bone=B['head']))
        P.append(part(lambda p: np.maximum(np.abs(kopf(p) - .012) - .012, np.abs((p - V(0, y - .03, 0)) @ V(0, .97, -.24) + .0) - .022), '#3b2b2a', (.7, 0, 0), 500, 80, aok=0, bone=B['head']))
    return f
def kopfhoerer(col, l):
    def f(P, two, o, kopf, torso):
        x = o.get('kopf', (.35,))[0] + .02; two(part(cyl((x, 1.3, .0), .115, .045, .03, rot(0, 0, 90)), col, (.35, 0, 0), 420, 50, aok=.3, bone=B['head'])); two(part(tor((x + .045, 1.3, 0), .072, .014, rot(0, 0, 90)), l, (.3, 0, 1), 260, 50, aok=0, bone=B['head']))
        P.append(part(inter(tor((0, 1.3, 0), x + .015, .028, rot(90)), plane((0, -1, 0), -1.32)), col, (.35, 0, 0), 600, 90, aok=.3, bone=B['head']))
    return f
def rucksack(col, col2, l=None):
    def f(P, two, o, kopf, torso):
        P.append(part(su(.02, box((0, .84, -.2), (.13, .15, .075), .045), box((0, .78, -.28), (.09, .07, .03), .025)), fur(col, n=.05), (.8, 0, 0), 700, 60, aos=.1, bone=B['chest'])); P.append(part(cap((-.13, 1.01, -.19), (.13, 1.01, -.19), .05), col2, (.85, 0, 0), 260, 50, aok=.4, bone=B['chest']))
        if l: P.append(part(ell((0, .79, -.312), (.03, .03, .012)), l, (.3, 0, 1), 120, 40, aok=0, bone=B['chest']))
    return f
def kiemen(P, two, o, kopf, torso):
    for y, a, l in ((1.45, 38, .26), (1.33, 8, .3), (1.21, -20, .24)):
        r = np.radians(a); e = V(.31 + np.cos(r) * l, y + np.sin(r) * l, -.08); s = V(.29, y, -.03); st = [path([s, (s + e) / 2 + V(0, .03, 0), e], [.034, .028, .012], .02)]; n = V(-np.sin(r), np.cos(r), 0)
        for k in np.linspace(.25, .95, 6):
            for sg in (-1, 1): q = s + (e - s) * k; st.append(cap(q, q + n * sg * .062 * (1.15 - k * .5) + (e - s) * .12, .016, .007))
        g = su(.015, *st); two(part(g, lambda v, N, s=s: hexc('#e0357e') + (hexc('#ff9ad0') - hexc('#e0357e')) * np.clip(ln(v - s)[:, None] / .3, 0, 1), (.4, 0, .28), 700, 80, aok=.3, bone=chain(['head', 'earL'], .3) if False else B['earL']))
    fin = lambda p: np.maximum(ell((0, .72, -.5), (.02, .2, .3))(p), 0 * p[..., 0] - 1); P.append(part(su(.05, path([(0, .6, -.13), (0, .64, -.4), (0, .74, -.68)], [.1, .065, .015], .04), ell((0, .72, -.46), (.018, .17, .27), rot(-18))), fur('#f77fb4', '#ff9fcb', .5, .9), (.45, 0, .06), 900, 72, aos=.1, bone=chain(['tail1', 'tail2', 'tail3'], .14)))
def flosse(P, two, o, kopf, torso): P.append(part(path([(0, 1.58, .1), (0, 1.66, -.06), (0, 1.55, -.26)], [.03, .045, .01], .03), '#ff9fcb', (.4, 0, .1), 200, 50, aok=0, bone=B['head']))
def antenne(P, two, o, kopf, torso):
    two(part(path([(.16, 1.55, 0), (.2, 1.72, -.03), (.23, 1.84, -.06)], [.02, .012, .012]), '#c9d2dc', (.25, .9, 0), 160, 50, aok=0, bone=B['earL'])); two(part(ell((.232, 1.87, -.065), .042), '#ff5a3c', (.3, 0, 1), 200, 32, aok=0, bone=B['earL']))
    P.append(part(sub(box((0, 1.3, .335), (.27, .17, .03), .03), box((0, 1.31, .37), (.235, .135, .03), .03)), '#e9eef2', (.3, .6, 0), 500, 70, aok=0, bone=B['head'])); P.append(part(box((0, 1.31, .335), (.24, .14, .02), .02), '#07131c', (.08, 0, .02), 200, 50, aok=0, bone=B['head']))
    two(part(ell((.1, 1.34, .358), (.042, .062, .012)), '#4dfcff', (.2, 0, 1), 200, 40, aok=0, bone=B['head'])); P.append(part(path([(x, 1.245 + 3.4 * x * x, .36) for x in np.linspace(-.075, .075, 6)], .011), '#4dfcff', (.2, 0, 1), 200, 60, aok=0, bone=B['head']))
    two(part(cyl((.375, 1.3, 0), .1, .035, .02, rot(0, 0, 90)), '#ff8a1e', (.35, .3, 0), 320, 44, aok=0, bone=B['head'])); P.append(part(cyl((0, .86, .14), .07, .02, .01, rot(90)), '#4dfcff', (.2, 0, .9), 240, 44, aok=0, bone=B['chest']))
    P.append(part(su(.01, *[box((x, .84, -.17), (.05, .13, .05), .03) for x in (-.07, .07)]), '#ff8a1e', (.35, .4, 0), 500, 60, aok=.4, bone=B['chest'])); two(part(cyl((.07, .69, -.18), .035, .025, .01), '#ffd36a', (.3, 0, 1), 160, 40, aok=0, bone=B['chest']))
gl = lambda c, r: ell(c, r)
def alle():
    H = {}
    H['zisch'] = held(dict(fell='#7a4a8f', fell2='#5b3372', creme='#ffe3bd', iris='#ffb21e', iris2='#ffd968', gesicht=su(.05, mir(ell((.12, 1.36, .33), (.145, .185, .2))), ell((0, 1.18, .3), (.2, .13, .2))), schnauze=(.13, .09, .15), sv=.02, hand='#fff6e6', hand2='#ffb21e', schal='#12c7b4', schuh='#ff6a1f', schuh2='#fff6e6', sohle='#2b1c3a', duese='#ffd23c', lid=20, lidh=.05,
        extra=[stacheln, brille('#c98a3a', '#25e0d0'), ohr([(.21, 1.52, .02), (.27, 1.64, 0)], [.085, .05], '#5b3372', '#ffd0a0', .5)]))
    H['fenna'] = held(dict(fell='#f2762a', fell2='#d95a1c', creme='#fff3e2', iris='#2fa7ff', iris2='#8fdcff', gesicht=mir(ell((.15, 1.2, .24), (.2, .16, .22))), schnauze=(.105, .08, .17), sv=.03, jacke='#1f6b57', saum='#f3d9a0', gurt='#6b3f22', aermel='#1f6b57', hand='#4a2a1c', hand2='#f3d9a0', beine='#4a2a1c', hose='#5b4634', schuh='#8a4a24', schuh2='#f3d9a0', sohle='#2a1a12', lid=10, brauen='#7a2f10',
        extra=[ohr([(.17, 1.52, .0), (.24, 1.7, -.01), (.285, 1.86, -.03)], [.12, .08, .012], '#f2762a', '#fff0dc', .42, (1.77, '#3a1d14')), schweif([(0, .6, -.13), (0, .66, -.38), (0, .86, -.6), (0, 1.12, -.68)], [.06, .13, .15, .03], '#f2762a', '#fff6ea', .62), schopf, rucksack('#8a5a30', '#c9b28a', '#7dff9a')]))
    H['ori'] = held(dict(fell='#ff9cc9', fell2='#f77fb4', creme='#ffe6f1', iris='#6a3cff', iris2='#b79bff', kopf=(.38, .3, .31), schnauze=(.16, .085, .11), nase='#d6487f', jacke='#12a5c9', saum='#e8fbff', leucht='#7dfcff', aermel='#12a5c9', hand='#ffb7d8', hand2='#e8fbff', beine='#0d7fa3', hose='#0d7fa3', schuh='#ffd23c', schuh2='#e8fbff', sohle='#0d5f7d', lid=-6, lidh=.085, extra=[kiemen, flosse, rucksack('#e8fbff', '#12a5c9', '#7dfcff')]))
    H['taps'] = held(dict(w=1.22, fell='#fbfaf5', fell2='#f2efe6', creme='#ffffff', iris='#7a4a22', iris2='#c98a4a', kopf=(.38, .33, .33), schnauze=(.12, .085, .1), lidf='#1d1a22', jacke='#e2354a', saum='#ffd23c', aermel='#1d1a22', hand='#1d1a22', hand2='#ffd23c', beine='#1d1a22', hose='#2c3b66', schuh='#ffd23c', schuh2='#1d1a22', sohle='#fbfaf5', lid=-12, lidh=.075,
        extra=[lambda P, two, o, kopf, torso: two(part(inter(off(kopf, .008), ell((.15, 1.35, .28), (.14, .185, .14), rot(0, 0, 24))), '#1d1a22', (.85, 0, 0), 500, 70, aok=0, bone=B['head'])), ohr([(.25, 1.56, .0), (.29, 1.62, 0)], [.1, .09], '#1d1a22', None, .55), kopfhoerer('#2b2f45', '#3df0ff'), schweif([(0, .6, -.15), (0, .63, -.24)], [.07, .075], '#1d1a22')]))
    H['klonk'] = held(dict(fell='#dfe6ec', fell2='#b9c5d0', creme='#dfe6ec', bauch=0, schnauzeAn=0, hand='#ff8a1e', hand2='#4dfcff', handL=.9, aermel='#8c99a6', beine='#8c99a6', schuh='#ff8a1e', schuh2='#e9eef2', sohle='#2a323c', duese='#4dfcff', az=.1, kopfform=lambda k: box((0, 1.3, .02), (.35, .27, .3), .12), extra=[antenne]))
    H['nara'] = held(dict(w=.95, fell='#f7f4ff', fell2='#ddd6f5', creme='#ffffff', iris='#ff4d8d', iris2='#ffa3c4', schnauze=(.105, .08, .1), nase='#ff7aa5', jacke='#4b2fb0', saum='#ffcf5a', leucht='#ffcf5a', aermel='#4b2fb0', hand='#ffffff', hand2='#ffcf5a', beine='#f7f4ff', hose='#2b1f66', schuh='#ff4d8d', schuh2='#ffffff', sohle='#2b1f66', duese='#ffcf5a', lid=8, schopf='#b79bff',
        extra=[ohr([(.13, 1.55, .0), (.18, 1.8, -.03), (.23, 2.02, -.1), (.26, 2.14, -.17)], [.07, .088, .075, .02], '#f7f4ff', '#ffb0cc', .42, (1.99, '#b79bff')), schopf, schweif([(0, .62, -.17), (0, .66, -.24)], [.075, .085], '#ffffff')]))
    # Klonk hat einen Bildschirm statt Augen: Augen/Lider liegen im Kopf verborgen
    return H
if __name__ == '__main__':
    import sys, time; t = time.time(); D = '../../funkrenner/daten/'; import os; os.makedirs(D, exist_ok=True); save(D + 'helden.bin', alle(), {'pos': POS, 'par': PAR, 'namen': list(B)}); print(time.time() - t)
