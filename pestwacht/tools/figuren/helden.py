"""Pestwacht · Figuren zusammenstellen und bauen: python3 helden.py veit [ausgabeordner]"""
import sys
from backen import *
from backen import _n2
TD = D + 'textures/'

def kopf(K, skin, eyes='grey', brow='eyebrow001', haut='#e0b49a', hair=None, haircol='#5a5048', gloves=False, hands=True, area=.30, narbe=None, bart=None, bartcol='#6a6058', schmutz=.5):
    """Gesicht, Hals, Hände, Augen, Brauen, Haar"""
    out = []; hm = W[:, [BI['head'], BI['neck']]].sum(1); top = K.J['neck'][1] - .9
    im = img(TD + 'skin_' + skin + '.jpg', 2048)
    if 'african' in skin: g_ = im[..., :3].mean(2, keepdims=True); im = im.copy(); im[..., :3] = np.clip(g_ * np.array([1.30, .96, .74]) * .55 + im[..., :3] * np.array([.92, 1.0, 1.0]) * .45, 0, 1) * 1.12
    mask = (hm > .02) & (K.P[:, 1] > top); jaw = K.J['head']
    mund = (K.P[BM['joints']['oris01____tail']].mean(0) + K.P[BM['joints']['oris05____tail']].mean(0)) / 2
    lz = K.P[(abs(K.P[:, 0]) < .15) & (hm > .5) & (abs(K.P[:, 1] - mund[1]) < .25)][:, 2].max()
    def bf(P):
        y = P[:, 1] - mund[1]; x = abs(P[:, 0]); hinten = sm(-.30, .2, P[:, 2] - jaw[2]); lip = sm(.15, .10, abs(y + .01)) * sm(.30, .24, x) * sm(.45, .25, mund[2] - P[:, 2]); linie = .02 + .95 * sm(.38, .72, x); backe = sm(linie + .12, linie - .08, y); schnurr = sm(.25, .19, y) * sm(.42, .32, x) * sm(.02, .10, y)
        return np.clip(hinten * np.maximum(backe, schnurr) * (1 - lip) * sm(-1.25, -.95, y), 0, 1)
    def fn(col, P, N, r, H):
        g = col.mean(1); n = noise(P, N, 2.5); H = H + (g - .5) * .05 + n * .004; r = .56 + .12 * n
        if haut is not None: col = col * hexc(haut) * 1.08
        col = col * (1 + .1 * n)[:, None]
        if bart: f = np.clip(bf(P) * 1.3, 0, 1) * .75; s = samp(_n2, P[:, 0] * 1.9, P[:, 1] * .2); col = col * (1 - f)[:, None] + (hexc(bartcol) * (.35 + .6 * s)[:, None]) * f[:, None]
        if narbe: 
            a, b = np.array(narbe[0]), np.array(narbe[1]); d = b - a; q = P[:, :2] - a; t = np.clip(q @ d / (d @ d), 0, 1); e = np.linalg.norm(q - t[:, None] * d, axis=1) * (P[:, 2] > jaw[2] + .5) + 9 * (P[:, 2] <= jaw[2] + .5); k = np.exp(-(e / .035) ** 2); col = col * (1 - .5 * k)[:, None] + hexc('#c98a7c') * (.5 * k)[:, None]; H = H - .03 * k
        return np.clip(col, 0, 1), r, H
    if bart:
        f = bf(K.P); m = (hm > .5) & (f > .02) & (K.P[:, 1] > top); unten = sm(-.15, -.6, K.P[:, 1] - mund[1]) * sm(.6, 1.2, K.P[:, 2] - jaw[2]); b = K.shell(m, .03 + bart * (.09 * f + .22 * unten * f), 'bart', smooth=0, lip=0, area=.05, col=bartcol, f=bf, alpha=True, minoff=0); b.V[:, 1] -= .18 * bart * np.interp(b.V[:, 1] - mund[1], [-.8, -.2], [1, 0]); out.append(b)
    # Gesicht größer im Atlas: nur sichtbare Kopfflächen
    sel = mask[FV].all(1); c = K.P[FV].mean(1); inner = (K.N[FV].mean(1)[:, 2] < -.2) & (c[:, 2] > jaw[2] + .55) & (abs(c[:, 0]) < .7); sel &= ~inner
    p = K._cut(K.P, sel, 'img', 0, area); u = UV[FU[sel]].reshape(-1, 2); p.o.update(im=im, box=(u.min(0), u.max(0)), fn=fn, schmutz=schmutz * .4); out.append(p)
    if hands and not gloves:
        for s in ('.L', '.R'):
            m = W[:, [BI[b + s] for b in ('hand', 'thumb', 'fa', 'fb', 'loarm')]].sum(1) > .5; m &= K.along('loarm' + s, 'hand' + s) > .72; sl = m[FV].all(1); p = K._cut(K.P, sl, 'img', 0, .035); u = UV[FU[sl]].reshape(-1, 2); p.o.update(im=im, box=(u.min(0), u.max(0)), fn=lambda col, P, N, r, H: (col * (hexc(haut) * 1.08 if haut else 1), r, H), schmutz=schmutz); out.append(p)
    def card(f, tx, area, alpha, dye=None, rough=.6, **o):
        V, fv, fu, uv, Wt, m = proxy(f, K.P); key, inv = np.unique(np.stack([fv.ravel(), fu.ravel()], 1), axis=0, return_inverse=True); q = inv.reshape(-1, 4); v = V[key[:, 0]]; u = uv[key[:, 1]]; T = tris(q); T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; Nn = vnormals(V, tris(fv))[key[:, 0]]
        im_ = img(TD + tx, 1024, 'RGBA'); 
        if dye: g = im_[..., :3].mean(2); g = g / max(g[im_[..., 3] > .5].mean(), .05); im_ = im_.copy(); im_[..., :3] = np.clip(hexc(dye) * np.clip(g, .3, 3)[..., None] ** .45, 0, 1)
        if not alpha: im_ = im_[..., :3]
        lo, hi = u.min(0), u.max(0); v = v + Nn * o.pop('hoch', 0); return Part(v, T, (u - lo) / np.maximum(hi - lo, 1e-6), Wt[key[:, 0]], 'img', area, Nn, im=im_, box=(lo, hi), rough=rough, alpha=alpha, asp=(hi - lo)[0] / (hi - lo)[1], **o)
    e = card('eyes_low-poly', 'eyes_' + eyes + '.png', .012, False, rough=.12, sauber=True); out.append(e)
    if brow: out.append(card('eyebrows_' + brow, 'eyebrows_' + brow + '.png', .012, True, haircol, hoch=.03))
    if hair:
        t = [x for x in CAT['hair'] if x['id'] == hair][0]['material']; h = card('hair_' + hair, t['diffuse'], .13, True, haircol, .92); out.append(h)
    return out
CAT = json.load(open(D + 'catalog.json'))

def flaeche(A, B, C_, n=9): return None
def achse(z, x):
    """Rahmen aus Blickrichtung z und ungefährer x-Richtung"""
    Z = nrm(np.array(z, float)); X = np.array(x, float); X = nrm(X - Z * (X @ Z)); return X, np.cross(Z, X), Z

def umhang(K, col, y1=-6.6, breit=2.9, mat='cloth', trim=None, area=.16, voll=1.0, fell=None):
    J = K.J; r, c = 16, 34; t = np.linspace(0, 1, r)[:, None]; u = np.linspace(-1, 1, c)[None]; sy = J['neck'][1] - .25; bx = abs(J['uparm.L'][0])
    # oben auf den Schultern, unten hinter den Beinen
    back = K.P[(W[:, [BI['chest'], BI['clav.L'], BI['clav.R']]].sum(1) > .6)]; zb = back[:, 2].min() - .12
    w = 1.55 + (breit - 1.55) * sm(0, .9, t) ** .8; a = u * (1.35 - .35 * t); x = np.sin(a) / np.sin(1.35) * w * 1.0; 
    y = sy + (y1 - sy) * t - .55 * np.abs(u) ** 2 * (1 - t) ** 2; vorn = np.cos(a); z = zb - .30 - .75 * sm(.1, 1, t) + (1 - vorn) * (1.7 - .7 * t) + .25 * sm(.25, 0, t) * np.abs(u)
    f = np.sin(u * 13 + 1.5 * np.sin(u * 5 + 1)) * .17 * voll * sm(.06, .75, t) + np.sin(u * 23 + 4 * t) * .05 * sm(.2, .9, t); z = z + f * vorn; x = x + f * np.sin(a) * .6; y = y - .18 * np.abs(np.sin(u * 7.3 + 2)) * sm(.8, 1, t)
    V = np.stack([x, y, z], -1); wt = np.zeros(V.shape[:2] + (len(BONES),)); s1, s2 = sm(.05, .5, t), sm(.45, .95, t); sh = sm(.25, 0, t) * np.abs(u) ** 2 * .5; wt[..., BI['chest']] = (1 - s1) * (1 - sh); wt[..., BI['cape1']] = s1 * (1 - s2); wt[..., BI['cape2']] = s1 * s2; wt[..., BI['clav.L']] = (1 - s1) * sh * (u > 0); wt[..., BI['clav.R']] = (1 - s1) * sh * (u <= 0)
    return grid(V, wt, mat, area, thick=.09, asp=1.0, flip=False, inner=True, col=col, tex='wolle', sc=.4, schmutz=1.6, **(dict(trim=trim, trimw=.04) if trim else {}))

def schulter(K, s, col, n=3, r=1.0, rand='#7a5a34', area=.05, **o):
    """Schulterplatte aus überlappenden Lamellen"""
    J = K.J; sd = 1 if s == '.L' else -1; A = J['uparm' + s]; d = nrm(J['loarm' + s] - A); out = []; up = nrm(np.array([sd * .55, 1, 0]) - d * (d @ np.array([sd * .55, 1, 0]))); fr = np.cross(d, up)
    for k in range(n):
        rr = (1.02 - .09 * k) * r; rows, cols = 7, 15; ph = np.linspace(-1.75, 1.75, cols)[None]; q = np.linspace(0, 1, rows)[:, None]; a0 = -.95 + .55 * k; ln = 1.0 if k == 0 else .62; pos = a0 + q * ln; rad = rr * (np.sqrt(np.clip(1 - ((pos - .15) / 1.35) ** 2, .05, 1)) if k == 0 else 1.0 + .05 * q) * (1 + .10 * sm(.75, 1, q)) + .03 * (n - k)
        V = A + d * (pos[..., None] + .10 * np.cos(ph)[..., None] * 0) + rad[..., None] * (np.cos(ph)[..., None] * up + np.sin(ph)[..., None] * fr * .98); w = bw(1, **{('uparm' + s).replace('.', '_'): .22 + .16 * k, ('clav' + s).replace('.', '_'): .78 - .16 * k})[0]
        out.append(grid(V, np.broadcast_to(w, V.shape[:2] + (len(BONES),)), 'plate', area * (1.4 if k == 0 else .7), thick=.09, asp=2.0, flip=sd < 0, inner=True, col=col, rand=rand, **o))
    return out

def guertel(K, y, h, col, off=.3, mat='leather', area=.03, schnalle=True, **o):
    p = K.skirt(y + h / 2, y - h / 2, mat, ease=off, flare=0, amp=0, rows=4, seg=36, thick=.1, area=area, col=col, naht=False, **o); p.o['asp'] = 4
    th = p.V; w = bw(1, spine=.5, hips=.5) if y > K.J['hips'][1] else bw(1, hips=1); p.W = np.broadcast_to(w[0], p.W.shape).copy(); out = [p]
    if schnalle:
        z = p.V[abs(p.V[:, 0]) < .3][:, 2].max(); q = lambda x, yy, a, b: slab([(-a, -b), (a, -b), (a, b), (-a, b)], .05, 'plate', w[0], (np.array([x, yy, z + .04]), np.array([1, 0, 0]), np.array([0, 1, 0]), np.array([0, 0, 1])), area=.004, col='#a98a52', bevel=.03)
        out += [q(0, y + h * .52, .34, .06), q(0, y - h * .52, .34, .06), q(-.3, y, .06, h * .58), q(.3, y, .06, h * .58), q(.05, y, .3, .03)]
    return out

def riemen(K, ny):
    """Schulterriemen mit Schnalle über dem Brustpanzer"""
    out = []; g = W[:, [BI['chest'], BI['clav.L'], BI['clav.R'], BI['neck']]].sum(1) > .5
    for sd in (1, -1):
        x0 = sd * 1.02; Q = K.P[g & (abs(K.P[:, 0] - x0) < .3)]; c = np.array([ny - 1.0, Q[:, 2].mean()]); th = np.linspace(-.05, np.pi + .1, 17); q = Q[:, 1:3] - c; pts = []
        for a in th: d = np.array([np.sin(a), np.cos(a)]); pts.append(c + d * ((q @ d)[np.abs(q @ np.array([d[1], -d[0]])) < .4].max() + .40))
        pts = np.array(pts); V = np.stack([np.stack([np.full(17, x0 + e), pts[:, 0], pts[:, 1]], 1) for e in (-.2, .2)], 1); out.append(grid(V, np.broadcast_to(bw(1, chest=1)[0], V.shape[:2] + (len(BONES),)), 'leather', .008, thick=.08, asp=.3, flip=False, inner=True, col='#3a281b'))
    return out

def tasche(K, x, y, g, col):
    """Gürteltasche"""
    k = (abs(K.P[:, 1] - y) < .5) & (W[:, BI['hips']] + W[:, BI['spine']] + W[:, BI['upleg.L']] + W[:, BI['upleg.R']] > .7); a = nrm(np.array([np.sin(x), 0, np.cos(x)])); R = (K.P[k] - [0, 0, K.J['hips'][2]]) @ a; o = np.array([0, y, K.J['hips'][2]]) + a * (R.max() + .32); X = np.cross([0, 1, 0], a); M = (o, X, np.array([0, 1.0, 0]), a)
    w = bw(1, hips=1)[0]; r = [(-g * .8, -g), (-g, -g * .6), (-g * .95, g * .6), (g * .95, g * .6), (g, -g * .6), (g * .8, -g)]
    return [slab(r, g * .45, 'leather', w, M, bevel=g * .25, area=.012, col=col), slab([(-g, g * .7), (-g * 1.02, -.1 * g), (0, -.45 * g), (g * 1.02, -.1 * g), (g, g * .7)], g * .55, 'leather', w, M, bevel=g * .12, area=.01, col=col, naht=True), slab([(-.1, -.12), (.1, -.12), (.1, .1), (-.1, .1)], g * .55 + .05, 'plate', w, (o + np.array([0, -.35 * g, 0]), M[1], M[2], M[3]), area=.002, col='#a98a52')]

def hand_rahmen(K, s='.R'):
    """Griff: Ursprung in der Faust, Y entlang der Waffe, Z vom Handrücken weg"""
    J = K.J; a = J['hand' + s]; f = J['fa' + s]; t = J['thumb' + s]; d = nrm(f - a); y = nrm((t - a) - d * ((t - a) @ d)); z = nrm(np.cross(d, y)); 
    h = K.P[W[:, BI['fa' + s]] > .5].mean(0); innen = -z if (np.cross(y, d) @ z) * (1 if s == '.L' else -1) > 0 else z
    return (f + d * .15 + innen * .42, d, y, innen)

def faust(K, s):
    """Finger um einen Griff schließen (Ruheform wird direkt gebeugt)"""
    o, d, y, i = hand_rahmen(K, s); ax = nrm(np.cross(d, i)); P = K.P
    def dreh(P, piv, w, ang, ax=ax): c, s_ = np.cos(ang * w)[:, None], np.sin(ang * w)[:, None]; q = P - piv; return piv + q * c + np.cross(ax, q) * s_ + ax * (q @ ax)[:, None] * (1 - c)
    J = K.J; P[:] = dreh(P, J['fb' + s], W[:, BI['fb' + s]], 1.55); P[:] = dreh(P, J['fa' + s], W[:, BI['fa' + s]] + W[:, BI['fb' + s]], 1.15); P[:] = dreh(P, J['thumb' + s], W[:, BI['thumb' + s]], .55)
    K.N = vnormals(P, tris(FV))

def schwert(M, w, L=9.2, col='#aeb4b6', griff='#3a261a', messing='#8f7444'):
    o, X, Y, Z = M; F_ = (o, Z, Y, X); out = []
    prof = [(-.26, 0), (-.27, .3), (-.24, L * .55), (-.17, L * .93), (0, L), (.17, L * .93), (.24, L * .55), (.27, .3), (.26, 0)]; b = slab(prof, .055, 'plate', w, (o + Y * 1.05, F_[1], Y, F_[3]), bevel=.05, area=.028, col=col, rost=-.25, matt=-.05); b.o['asp'] = .25; out.append(b)
    out.append(slab([(-.075, .1), (-.05, L * .62), (.05, L * .62), (.075, .1)], .062, 'plate', w, (o + Y * 1.05, F_[1], Y, F_[3]), bevel=.02, area=.006, col='#6d7476', rost=0))
    out.append(slab([(-1.15, .12), (-1.1, -.1), (-.3, -.13), (.3, -.13), (1.1, -.1), (1.15, .12), (.3, .14), (-.3, .14)], .13, 'plate', w, (o + Y * .92, F_[1], Y, F_[3]), bevel=.05, area=.006, col=messing))
    out.append(lathe([(.02, -.95), (.12, -.9), (.13, 0), (.12, .85), (.02, .9)][::-1], 'leather', w, (o, F_[1], Y, F_[3]), seg=10, area=.006, col=griff)); out.append(lathe([(.01, -1.4), (.17, -1.35), (.25, -1.18), (.24, -1.02), (.1, -.9)][::-1], 'plate', w, (o, F_[1], Y, F_[3]), seg=10, area=.004, col=messing)); return out

def veit(lo=False):
    K = Koerper(g='male', age=.42, muscle=.92, weight=.56, height=.72, ideal=.75, extra={'head/head-square': .55, 'chin/chin-width-incr': .4, 'chin/chin-prominent-incr': .35, 'nose/nose-hump-incr': .5, 'nose/nose-width2-incr': .25, 'cheek/l-cheek-bones-incr': .5, 'cheek/r-cheek-bones-incr': .5, 'eyebrows/eyebrows-trans-down': .5, 'head/head-fat-decr': .4, 'torso/torso-vshape-incr': .4, 'neck/neck-scale-horiz-incr': .3})
    for s in ('.L', '.R'): faust(K, s)
    J = K.J; P = K.P; g = lambda *b: W[:, [BI[x] for x in b]].sum(1); out = kopf(K, 'middleage_caucasian_male', 'grey', 'eyebrow006', hair='short02', haircol='#4b443d', bart=.85, bartcol='#4f473f', gloves=True, narbe=((.42, 8.25), (.72, 7.35)))
    ny = J['neck'][1]; tors = (g('spine', 'chest', 'clav.L', 'clav.R', 'hips', 'neck') > .5) & (P[:, 1] < ny + .55 + .0) & (P[:, 1] > J['hips'][1] - .5); arm = lambda s, a, b: (g('uparm' + s, 'loarm' + s, 'clav' + s) > .4)
    # Wappenrock-Unterkleid mit Ketten an den Armen
    for s in ('.L', '.R'):
        up = (g('uparm' + s, 'clav' + s, 'loarm' + s) > .35) & (K.along('uparm' + s, 'loarm' + s) > -.15) & ((K.along('loarm' + s, 'hand' + s) < .35)); out.append(K.shell(up, .16, 'mail', smooth=3, area=.05, col='#7d8284'))
        lo_ = (g('loarm' + s, 'hand' + s) > .4) & (K.along('loarm' + s, 'hand' + s) > .05) & (K.along('loarm' + s, 'hand' + s) < 1.02); out.append(K.shell(lo_, .12, 'leather', smooth=2, area=.03, col='#3b2a1f'))
        out.append(K.tube('loarm' + s, 'hand' + s, .22, .93, 'plate', off=.2, prof=lambda t: .10 * (1 - t) ** 2 + .05 * sm(.9, 1, t), area=.035, col='#6f7475', rand='#6d5434'))
        hd = (g('hand' + s, 'thumb' + s, 'fa' + s, 'fb' + s, 'loarm' + s) > .6) & (K.along('loarm' + s, 'hand' + s) > .86); out.append(K.shell(hd, .07, 'leather', smooth=0, area=.04, col='#33251c', lip=.04))
        # Handrückenplatte
        o, d, y, i = hand_rahmen(K, s); out.append(slab([(-.42, -.5), (-.5, .35), (.1, .5), (.5, .3), (.5, -.4), (.1, -.52)], .05, 'plate', bw(1, **{('hand' + s).replace('.', '_'): 1})[0], (J['hand' + s] * .45 + J['fa' + s] * .55 - i * .42, d, y, -i if s == '.L' else -i), area=.008, col='#6f7475', rand='#6d5434'))
        # Beine: Hose, Stiefel, Beinschiene
        le = (g('upleg' + s, 'loleg' + s, 'hips') > .5) & (P[:, 1] < J['hips'][1] + .3) & (K.along('loleg' + s, 'foot' + s) < .6) & (P[:, 0] * (1 if s == '.L' else -1) > -.02); out.append(K.shell(le, .13, 'cloth', smooth=3, area=.05, col='#3a3632', tex='leinen'))
        out.append(K.tube('loleg' + s, 'foot' + s, .12, 1.0, 'leather', off=.17, prof=lambda t: .1 * np.sin(t * 9) ** 2 * (t > .5), area=.05, col='#3d2b1f', schmutz=2.2)); out.append(schuh(K, s, col='#3a281c', schmutz=2.6))
        out.append(K.tube('loleg' + s, 'foot' + s, .06, .84, 'plate', off=.24, prof=lambda t: .06 * (1 - t), area=.05, col='#6f7475', rand='#6d5434'))
        kn = J['loleg' + s]; X, Y, Z = np.array([1., 0, 0]), np.array([0, 1., 0]), np.array([0, 0, 1.]); zz = P[(abs(P[:, 1] - kn[1]) < .4) & (g('loleg' + s, 'upleg' + s) > .8)][:, 2].max(); th = np.linspace(-1.3, 1.3, 11)[None]; q = np.linspace(-1, 1, 8)[:, None]; r = .92 * np.sqrt(1 - (q * .8) ** 2); V = np.stack([kn[0] + r * np.sin(th) * .95, kn[1] + .05 - q * .72 * np.ones_like(th), zz - .62 + r * np.cos(th)], -1); w = bw(1, **{('loleg' + s).replace('.', '_'): .5, ('upleg' + s).replace('.', '_'): .5})[0]; out.append(grid(V, np.broadcast_to(w, V.shape[:2] + (len(BONES),)), 'plate', .02, thick=.08, asp=1.3, flip=True, col='#6f7475', rand='#6d5434'))
    # Gambeson und Brustpanzer
    out.append(K.shell(tors, .17, 'cloth', smooth=6, area=.08, col='#4b2f28', tex='leinen', muster=26))
    kz = tors & (P[:, 1] > J['spine'][1] - .05) & (P[:, 1] < ny - .02) & (abs(P[:, 0]) < abs(J['uparm.L'][0]) - .02) & (g('uparm.L', 'uparm.R') < .45); mitte = sm(1.0, .0, abs(P[:, 0])) * sm(J['spine'][1], J['chest'][1] + 1.5, P[:, 1]) * (K.N[:, 2] > .3)
    out.append(K.shell(kz, .36, 'plate', smooth=26, area=.14, lip=.16, minoff=.24, noise=None, col='#74797a', rost=-.05, formen=dict(y0=J['spine'][1], y1=ny, x=abs(J['uparm.L'][0]))))
    out += riemen(K, ny)
    # Halsberge
    A = J['neck'] + [0, -.35, .12]; th = np.linspace(0, 2 * np.pi, 29); rw = np.linspace(0, 1, 6)[:, None]; R = 1.55 - .72 * sm(0, .55, rw) + .1 * sm(.75, 1, rw); V = np.stack([A[0] + R * np.sin(th) * 1.0, A[1] - .1 + 1.15 * rw + .0 * th - .28 * np.cos(th) * (1 - rw * .4), A[2] + R * np.cos(th) * .92 + 0 * rw], -1); out.append(grid(V[::-1], np.broadcast_to(bw(1, chest=.7, neck=.3)[0], V.shape[:2] + (len(BONES),)), 'plate', .03, thick=.09, asp=3, closed=True, flip=True, inner=True, col='#74797a', rand='#6d5434'))
    # Wappenrock-Schoß, Plattenschurz, Gürtel
    hy = J['hips'][1]; out.append(K.skirt(hy + .55, J['loleg.L'][1] + .6, 'cloth', ease=.30, flare=.55, folds=11, amp=.15, area=.12, inner=True, open=.16, hem=.25, col='#27474a', tex='wolle', trim='#8a713f', trimw=.035, schmutz=1.8))
    out.append(K.skirt(hy + 1.0, hy - .25, 'plate', ease=.42, flare=.22, folds=1, amp=0, rows=6, seg=40, area=.05, thick=.1, col='#6b7071', rand='#6d5434', inner=True)); out += guertel(K, hy + 1.0, .5, '#3a281b', off=.52); out += tasche(K, -1.0, hy + .15, .5, '#4a3322')
    for s in ('.L', '.R'): out += schulter(K, s, '#74797a', 3, 1.16)
    # Fellkragen und Umhang
    th = np.linspace(.75, 2 * np.pi - .75, 41); rr = np.linspace(0, 2 * np.pi, 9)[:, None]; n1 = _n2[(np.arange(9)[:, None] * 31) % 512, (np.arange(41) * 47) % 512]; cr = .46 + .2 * n1; R0 = 1.42; V = np.stack([np.sin(th) * (R0 - .1 + .45 * np.abs(np.sin(th)) + cr * np.cos(rr)), J['neck'][1] - .1 - .38 * np.abs(np.sin(th)) + .15 * (1 - np.cos(th)) + cr * np.sin(rr) * .8, J['neck'][2] + .05 + np.cos(th) * (R0 * .85 + cr * np.cos(rr))], -1); V[-1] = V[0]
    out.append(grid(V, np.broadcast_to(bw(1, chest=.6, clav_L=.2, clav_R=.2)[0], V.shape[:2] + (len(BONES),)), 'fur', .06, asp=3, flip=False, col='#5a4c40')); out.append(umhang(K, '#1f3d40', trim='#8a713f'))
    M = hand_rahmen(K, '.R'); out += schwert(M, bw(1, hand_R=1)[0]); return K, out

def rahmen(o, up=(0, 1, 0), x=(1, 0, 0)):
    Y = nrm(np.array(up, float)); X = np.array(x, float); X = nrm(X - Y * (X @ Y)); return np.array(o, float), X, Y, np.cross(X, Y)

def waffe(K, s, art, A, out):
    """Waffen und Geräte in der Faust, Y zeigt entlang des Schafts"""
    o, d, y, i = hand_rahmen(K, s); w = bw(1, **{('hand' + s).replace('.', '_'): 1})[0]; M = (o, i, y, d); F_ = (o, d, y, i); at = lambda q, M=M: (o + y * q, M[1], M[2], M[3]); st, me, hz = A.get('stahl', '#8d9496'), A.get('messing', '#8f7444'), A.get('holz', '#4f3824')
    schaft = lambda a, b, r=.12, col=hz: out.append(lathe([(.02, a), (r, a + .08), (r * 1.05, (a + b) / 2), (r, b - .08), (.02, b)][::-1], 'wood', w, M, seg=8, area=.02, col=col, len=8)); wick = lambda a, b, r=.16: out.append(lathe([(r * .8, a), (r, a + .05), (r, b - .05), (r * .8, b)][::-1], 'leather', w, M, seg=8, area=.006, col='#33241a'))
    S = lambda p, h, mat='plate', Q=F_, bv=.05, ar=.015, **k: out.append(slab(p, h, mat, w, Q, bevel=bv, area=ar, **k)); ring = lambda a, r=.2, h=.16, col=me: out.append(lathe([(r * .7, a - h), (r, a - h * .7), (r, a + h * .7), (r * .7, a + h)][::-1], 'plate', w, M, seg=10, area=.004, col=col))
    if art == 'schwert': out += schwert((o, i, y, d), w, L=A.get('lang', 8.4), messing=me)
    elif art == 'grossschwert': out += schwert((o, i, y, d), w, L=11.5, messing=me)
    elif art == 'saebel':
        t = np.linspace(0, 1, 9); L_ = 7.6; c = .9 * t ** 2; S([(a - .2 * (1 - q ** 4), .1 + q * L_) for a, q in zip(c, t)] + [(a + .22 * (1 - q ** 3), .1 + q * L_) for a, q in zip(c[::-1], t[::-1])][1:], .06, Q=(o + y * .95, d, y, i), col='#aeb4b6', rost=-.25, ar=.03); ring(.9, .42, .07); wick(-.9, .8, .13); ring(-1.0, .2)
    elif art == 'dolch': S([(-.17, 0), (-.15, 1.9), (0, 3.1), (.15, 1.9), (.17, 0)], .06, Q=(o + y * .8, d, y, i), col='#aab0b2', rost=-.2); S([(-.5, -.08), (.5, -.08), (.5, .08), (-.5, .08)], .13, Q=(o + y * .78, d, y, i), col=me, ar=.004); wick(-.7, .7, .12); ring(-.8, .17, .1)
    elif art == 'axt':
        schaft(-2.6, 5.2, .14); wick(-.8, 1.0); S([(.1, 3.5), (.5, 3.7), (1.5, 2.7), (1.95, 3.6), (2.05, 4.5), (1.7, 5.5), (.5, 4.7), (.1, 4.85)], .13, col=st, bv=.11, ar=.04, rost=-.05); S([(-.1, 3.8), (-.95, 4.0), (-1.0, 4.35), (-.1, 4.6)], .15, col=st, ar=.01); ring(3.4, .22); ring(5.0, .22)
    elif art == 'hammer':
        schaft(-3.0, 5.6, .16); wick(-1.2, 1.2, .2); S([(-1.35, 4.2), (-1.35, 5.7), (-1.1, 5.85), (1.1, 5.85), (1.35, 5.7), (1.35, 4.2), (1.1, 4.05), (-1.1, 4.05)], .72, col=st, bv=.14, ar=.05, rost=.05); 
        for q in (-.95, .95): S([(q - .1, 4.0), (q - .1, 5.9), (q + .1, 5.9), (q + .1, 4.0)], .78, col=me, ar=.006)
        ring(3.85, .28)
    elif art == 'kolben':
        schaft(-2.0, 4.4, .14); wick(-.8, .9)
        for k in range(6): a = k * np.pi / 3; e = i * np.cos(a) + d * np.sin(a); S([(.1, 3.5), (.62, 3.9), (.8, 4.4), (.62, 4.9), (.1, 5.2)], .06, Q=(o, e, y, np.cross(e, y)), col=st, ar=.006)
        ring(3.4, .24); ring(5.25, .2)
    elif art in ('stab', 'kristallstab', 'linde'):
        schaft(-7.4, 6.2, .13); ring(5.7, .22); ring(1.4, .18, .1); lc = A.get('glut', '#ffd98a')
        if art == 'linde':
            for sd in (1, -1):
                t = np.linspace(0, 1, 7); p = [(sd * (1.0 * np.sin(q * 2.6)), 5.9 + 2.3 * q) for q in t]; S([(a - .12, b) for a, b in p] + [(a + .12 * (1 - .8 * q), b + .05) for (a, b), q in zip(p[::-1], t[::-1])], .11, 'wood', col=hz, ar=.01)
        else:
            for k in range(4): a = k * np.pi / 2; e = i * np.cos(a) + d * np.sin(a); S([(.05, 6.0), (.5, 6.4), (.62, 7.1), (.42, 7.7), (.34, 7.65), (.46, 7.1), (.36, 6.55), (.05, 6.25)], .07, Q=(o, e, y, np.cross(e, y)), col=me, ar=.004)
        out.append(lathe([(.02, -.62), (.3, -.25), (.33, .1), (.02, .8)][::-1], 'glow', w, at(7.1), seg=7, area=.004, col=lc))
    elif art == 'laterne':
        v = (o - np.array([0, 0, 0]), np.array([1., 0, 0]), np.array([0, 1., 0]), np.array([0, 0, 1.])); q = lambda h: (o + np.array([0, h, 0]), *v[1:]); eis = '#3c4244'
        out.append(lathe([(.04, -.1), (.07, -.1), (.07, -.75), (.04, -.75)], 'plate', w, q(0), seg=6, area=.002, col=eis)); out.append(lathe([(.02, -.65), (.2, -.75), (.62, -1.15), (.66, -1.25), (.02, -1.25)], 'plate', w, q(0), seg=6, area=.01, col=eis)); out.append(lathe([(.02, -2.35), (.66, -2.35), (.68, -2.5), (.02, -2.55)], 'plate', w, q(0), seg=6, area=.006, col=eis)); out.append(lathe([(.02, -1.3), (.34, -1.35), (.4, -1.8), (.34, -2.3), (.02, -2.35)], 'glow', w, q(0), seg=8, area=.004, col=A.get('glut', '#ffc56a')))
        for k in range(6): a = k * np.pi / 3; out.append(slab([(-.05, -2.4), (.05, -2.4), (.05, -1.2), (-.05, -1.2)], .06, 'plate', w, (o + np.array([np.sin(a) * .56, 0, np.cos(a) * .56]), v[1], v[2], v[3]), area=.0015, col=eis))
    elif art == 'bogen':
        t = np.linspace(-1, 1, 19); L_ = 6.6; b = 1.5 * (1 - np.abs(t) ** 1.7) - .55 * sm(.8, 1, np.abs(t)) * -1; p = [(q, L_ * tt) for q, tt in zip(b - 1.5, t)]; di = .2 - .11 * np.abs(t); S([(a - e, h) for (a, h), e in zip(p, di)] + [(a + e, h) for (a, h), e in zip(p[::-1], di[::-1])], .1, 'wood', col=hz, ar=.04, bv=.04); wick(-.7, .7, .2); out.append(lathe([(.025, -L_ + .1), (.03, 0), (.025, L_ - .1)][::-1], 'cloth', w, (o + d * (b[0] - 1.5), i, y, d), seg=4, area=.002, col='#c9bfa6'))
    elif art == 'armbrust':
        f = nrm(np.cross(y, i)); f = f if f @ d > 0 else -f; Q = (o, y, d, i); S([(-.2, -2.4), (.25, -2.6), (.22, 3.6), (-.12, 3.6)], .2, 'wood', Q=(o + y * .35, y, d, i), col=hz, ar=.03); t = np.linspace(-1, 1, 11); p = [(3.0 * q, 3.3 - 1.1 * q * q) for q in t]; S([(a, b - .12) for a, b in p] + [(a, b + .12) for a, b in p[::-1]], .09, Q=(o + y * .5, i, d, y), col=st, ar=.02); S([(-2.95, 2.2), (0, .9), (2.95, 2.2), (0, 1.0)], .02, 'cloth', Q=(o + y * .5, i, d, y), col='#c9bfa6', bv=.005, ar=.002); S([(-.06, -1.2), (.06, -1.2), (.06, 4.4), (-.06, 4.4)], .05, 'wood', Q=(o + y * .66, i, d, y), col='#8a7350', ar=.004)
    elif art == 'flasche':
        v = (np.array([1., 0, 0]), np.array([0, 1., 0]), np.array([0, 0, 1.])); out.append(lathe([(.14, 1.3), (.16, .75), (.5, .3), (.62, -.1), (.5, -.5), (.02, -.6)], 'glow', w, (o + np.array([0, .2, 0]), *v), seg=10, area=.01, col=A.get('glut', '#6fae7a'))); out.append(lathe([(.02, 1.6), (.16, 1.55), (.17, 1.2), (.02, 1.2)], 'wood', w, (o + np.array([0, .2, 0]), *v), seg=8, area=.002, col='#6a4a30'))

def schild(K, A, out):
    """Schild am linken Unterarm"""
    J = K.J; a = J['loarm.L']; b = J['hand.L']; w = bw(1, loarm_L=.7, hand_L=.3)[0]; d = nrm(b - a); nz = nrm(np.array([1., 0, .25]) - d * (d @ np.array([1., 0, .25]))); X = np.cross(d, nz); art, c1, c2 = A['schild']; o = a * .35 + b * .65 + nz * .85; r_, c = 15, 13; t = np.linspace(-1, 1, r_)[:, None]; u = np.linspace(-1, 1, c)[None]
    if art == 'turm': bx, by = 1.75 * np.ones_like(t), 3.6 * np.ones_like(t)
    elif art == 'rund': bx, by = 2.4 * np.sqrt(1 - (t * .985) ** 2), 2.4 * np.ones_like(t)
    else: bx, by = 1.95 * np.where(t > 0, 1 - .06 * t ** 4, np.sqrt(np.clip(1 - np.abs(t) ** 1.9, .002, 1))), np.where(t > 0, 2.3, 3.4)
    nz = nrm(np.array([-.28, -.74, .60])); up = np.array([-.10, -.62, -.78]); up = nrm(up - nz * (up @ nz)); X = np.cross(up, nz); d = -up; o = a * .45 + b * .55 + nz * .62
    x = bx * u; h = -.55 * (x / 2.2) ** 2 - .18 * t ** 2 + (.35 * np.exp(-(x ** 2 + (t * by) ** 2) / .25)); V = o - d[None, None] * (t * by * np.ones_like(u))[..., None] + X * x[..., None] + nz * (h * np.ones_like(u))[..., None]
    V = V * 1.0; out.append(grid(V, np.broadcast_to(w, V.shape[:2] + (len(BONES),)), 'leather' if art != 'turm' else 'plate', .09, thick=.16, asp=1.4, flip=False, inner=True, col=c1, rand=c2) if art == 'turm' else grid(V, np.broadcast_to(w, V.shape[:2] + (len(BONES),)), 'cloth', .09, thick=.16, asp=1.0, flip=False, inner=True, col=c1, tex='leder', sc=.5, trim=c2, trimw=.06, trimtop=.06))
    Mt = lambda q, r: (o + nz * q - d * r, X, -d, nz); S = lambda p, h, q=.12, r=0, **k: out.append(slab(p, h, 'plate', w, Mt(q, r), bevel=.04, area=.01, **k)); S([(-.12, -2.1 if art == 'rund' else -2.9), (.12, -2.1 if art == 'rund' else -2.9), (.12, 2.0), (-.12, 2.0)], .1, q=.02, col=c2); out.append(lathe([(.62, -.05), (.6, .12), (.42, .34), (.02, .48)][::-1], 'plate', w, (o + nz * .08, X, nz, np.cross(X, nz)), seg=14, area=.012, col=c2, inner=True))

def zusatz(K, A, out):
    """Rüstteile, Kopfbedeckungen und Waffen der Helden"""
    J = K.J; P = K.P; g = lambda *b: W[:, [BI[x] for x in b]].sum(1); hy, ny = J['hips'][1], J['neck'][1]; hd = P[g('head') > .8]; top = hd[:, 1].max(); cz = (hd[:, 2].max() + hd[:, 2].min()) / 2; rx = (hd[:, 0].max() - hd[:, 0].min()) / 2; wh = bw(1, head=1)[0]; st, ra = A.get('stahl', '#6f7475'), A.get('messing', '#6d5434'); E = (np.array([1., 0, 0]), np.array([0, 1., 0]), np.array([0, 0, 1.]))
    tors = (g('spine', 'chest', 'clav.L', 'clav.R', 'hips', 'neck') > .5) & (P[:, 1] < ny + .1) & (P[:, 1] > hy - .5); kz = tors & (P[:, 1] > J['spine'][1] - .05) & (P[:, 1] < ny - .02) & (abs(P[:, 0]) < abs(J['uparm.L'][0]) - .02) & (g('uparm.L', 'uparm.R') < .45)
    if A.get('panzer'): out.append(K.shell(kz, .36, 'plate', smooth=26, area=.13, lip=.16, minoff=.24, col=st, rost=-.05, formen=dict(y0=J['spine'][1], y1=ny, x=abs(J['uparm.L'][0])))); out.extend(riemen(K, ny))
    if A.get('weste'): out.append(K.shell(kz, .30, 'leather', smooth=22, area=.12, lip=.12, minoff=.22, col=A['weste'], naht=True))
    for s in ('.L', '.R'):
        if A.get('schulter'): out.extend(schulter(K, s, A.get('schultercol', st), A['schulter'], A.get('schulterr', 1.1), rand=ra))
        if A.get('armschiene'): out.append(K.tube('loarm' + s, 'hand' + s, .2, .93, A.get('schienenmat', 'plate'), off=.24, prof=lambda t: .10 * (1 - t) ** 2 + .05 * sm(.9, 1, t), area=.03, col=A['armschiene'], rand=ra))
        if A.get('beinschiene'): out.append(K.tube('loleg' + s, 'foot' + s, .06, .84, 'plate', off=.26, prof=lambda t: .06 * (1 - t), area=.04, col=A['beinschiene'], rand=ra))
    if A.get('schurz'): out.append(K.skirt(hy + 1.0, hy - .3, 'plate', ease=.46, flare=.24, folds=1, amp=0, rows=6, seg=40, area=.05, thick=.1, col=st, rand=ra, inner=True))
    if A.get('fell'):
        th = np.linspace(.75, 2 * np.pi - .75, 41); rr = np.linspace(0, 2 * np.pi, 9)[:, None]; n1 = _n2[(np.arange(9)[:, None] * 31) % 512, (np.arange(41) * 47) % 512]; cr = .42 + .2 * n1; R0 = 1.35; V = np.stack([np.sin(th) * (R0 - .1 + .45 * np.abs(np.sin(th)) + cr * np.cos(rr)), ny - .1 - .38 * np.abs(np.sin(th)) + .15 * (1 - np.cos(th)) + cr * np.sin(rr) * .8, J['neck'][2] + .05 + np.cos(th) * (R0 * .85 + cr * np.cos(rr))], -1); V[-1] = V[0]; out.append(grid(V, np.broadcast_to(bw(1, chest=.6, clav_L=.2, clav_R=.2)[0], V.shape[:2] + (len(BONES),)), 'fur', .05, asp=3, flip=False, col=A['fell']))
    if A.get('kapuze'):
        # offene Kapuze: Bogen um das Gesicht, hinten geschlossen, läuft in den Nacken
        r_, c = 11, 25; q = np.linspace(0, 1, r_)[:, None]; a = np.linspace(-1, 1, c)[None]; ph = a * 2.25; cy = top - 1.05; R = rx * 1.0 + .34 + .1 * q; f = cz + .75 - 2.0 * q; fall = np.clip((np.abs(a) - .62) / .38, 0, 1); x = np.sin(ph) * R * (1 - .10 * q) * np.sqrt(np.clip(1 - (q * .998) ** 3, .003, 1)); y = cy + np.cos(ph) * (1.18 + .05 * np.sin(q * 3)) * np.sqrt(np.clip(1 - (q * .998) ** 3, .003, 1)) - .9 * fall ** 1.2 * (1 - .2 * q); z = f - .25 * fall + .22 * np.exp(-(a * 4) ** 2) * (1 - q) - .3 * fall * q
        V = np.stack([x, y, z * np.ones_like(a)], -1); wt = np.zeros(V.shape[:2] + (len(BONES),)); k = sm(.3, 1, fall) * .7; wt[..., BI['head']] = 1 - k; wt[..., BI['chest']] = k; out.append(grid(V, wt, 'cloth', .10, thick=.09, asp=1.4, flip=A.get('kflip', True), inner=True, col=A['kapuze'], tex='wolle', sc=.4, schmutz=1.4, ))
    if A.get('hut'):
        M = (np.array([0, top - .52, cz - .05]), nrm(np.array([1., .06, 0])), nrm(np.array([-.06, 1., -.10])), np.array([0, .10, 1.])); br = A.get('krempe', 2.05); out.append(lathe([(br, -.12), (br * .72, .0), (1.02, .06), (.98, .5), (.8, .92), (.4, 1.08), (.02, 1.1)][::-1], 'leather', wh, M, seg=24, area=.07, sq=(rx * 1.02 + .08, 1.06), col=A['hut'], inner=True, thick=.06)); out.append(lathe([(1.04, .08), (1.06, .12), (1.03, .34), (1.0, .36)][::-1], 'cloth', wh, M, seg=24, area=.01, sq=(rx * 1.02 + .08, 1.06), col=A.get('band', '#6b3a2a')))
        if A.get('feder'): out.append(slab([(-.05, 0), (-.24, .7), (-.2, 1.7), (.1, 2.5), (.26, 1.7), (.2, .7), (.05, 0)], .03, 'cloth', wh, (M[0] + np.array([-rx - .12, .15, -.1]), nrm(np.array([0, .3, 1.])), nrm(np.array([-.35, 1., -.6])), np.array([1., 0, 0])), bevel=.01, area=.01, col=A['feder']))
    if A.get('reif'):
        M = (np.array([0, top - .82, cz - .02]), E[0], nrm(np.array([0, 1., -.16])), E[2]); out.append(lathe([(1.0, -.07), (1.03, -.05), (1.03, .05), (1.0, .07)][::-1], 'plate', wh, M, seg=28, area=.01, sq=(rx + .1, 1.07), col=A['reif'], rost=-.4))
        for k in range(-3, 4): a = k * .3; h = .5 - .11 * abs(k); out.append(slab([(-.13, 0), (0, h), (.13, 0)], .04, 'plate', wh, (M[0] + np.array([np.sin(a) * (rx + .1), .03, np.cos(a) * 1.07]), np.array([np.cos(a), 0, -np.sin(a)]), E[1], np.array([np.sin(a), 0, np.cos(a)])), area=.002, col=A['reif'], rost=-.4))
    if A.get('stirn'): M = (np.array([0, top - .86, cz - .02]), E[0], nrm(np.array([0, 1., -.16])), E[2]); out.append(lathe([(1.0, -.13), (1.03, -.11), (1.03, .11), (1.0, .13)][::-1], 'leather' if A.get('stirnleder') else 'cloth', wh, M, seg=28, area=.012, sq=(rx + .08, 1.06), col=A['stirn']))
    if A.get('sturmhaube'): 
        M = (np.array([0, top - .95, cz - .05]), *E); out.append(lathe([(1.02, -.12), (1.05, .0), (1.0, .3), (.86, .72), (.55, 1.02), (.2, 1.14), (.02, 1.16)][::-1], 'plate', wh, M, seg=22, area=.07, sq=(rx * .97 + .12, 1.04), col=st, rost=.02, inner=True, thick=.06)); t = np.linspace(-.35, 1.9, 13); out.append(slab([(-np.cos(q) * -1.08, np.sin(q) * 1.2) for q in t] + [(np.cos(q) * 1.3, np.sin(q) * 1.5) for q in t[::-1]], .07, 'plate', wh, (M[0], E[2], E[1], -E[0]), area=.01, col=ra))
        out.append(slab([(-.12, .1), (.12, .1), (.1, -.75), (-.1, -.75)], .06, 'plate', wh, (M[0] + np.array([0, 0, 1.10]), *E), area=.004, col=ra))
        if A.get('fluegel'):
            for sd in (1, -1): out.append(slab([(0, -.2), (-.5, .3), (-1.0, 1.3), (-1.1, 2.1), (-.55, 1.6), (-.2, 1.0), (.25, .35)], .05, 'plate', wh, (M[0] + np.array([sd * (rx + .18), .15, 0]), E[2], nrm(np.array([sd * .3, 1, 0])), np.array([sd * 1., 0, 0]) if sd < 0 else np.array([-1., 0, 0])), area=.01, col=A['fluegel'], rost=-.3))
    if A.get('schuerzeleder'):
        r = K.skirt(hy + 1.2, J['loleg.L'][1] - .2, 'leather', ease=.42, flare=.8, folds=3, amp=0, seg=36, rows=7, area=.05, inner=True); V = r.V[:37 * 7].reshape(7, 37, 3); i = [int(x) % 36 for x in range(-7, 8)]; V = V[:, i]; w_ = r.W[:37 * 7].reshape(7, 37, -1)[:, i]; V[..., 2] += .05; out.append(grid(V, w_, 'leather', .05, thick=.08, asp=1.0, flip=True, inner=True, col=A['schuerzeleder'], naht=True, schmutz=2.4))
    ruecken = P[(g('chest') > .7)][:, 2].min(); wc = bw(1, chest=1)[0]
    if A.get('koecher'):
        a = nrm(np.array([-.45, 1., 0])); M = (np.array([.25, J['chest'][1] + .3, ruecken - .62]), np.cross(a, E[2]), a, E[2]); out.append(lathe([(.02, -2.3), (.36, -2.25), (.45, 1.5), (.48, 1.6), (.4, 1.62), (.02, 1.3)][::-1], 'leather', wc, M, seg=12, area=.03, col=A['koecher'], naht=True))
        for k in range(6): q = np.array([np.sin(k * 2.4), 0, np.cos(k * 2.4)]) * .2; b = M[0] + q[0] * M[1] + q[2] * M[3]; out.append(slab([(-.03, 0), (.03, 0), (.03, 1.5), (.16, 1.7), (.16, 2.3), (0, 2.5), (-.16, 2.3), (-.16, 1.7), (-.03, 1.5)], .025, 'cloth', wc, (b + a * .6, *[np.cos(k) * M[1] + np.sin(k) * M[3], a, -np.sin(k) * M[1] + np.cos(k) * M[3]]), bevel=.008, area=.002, col=('#c9bfa6', '#8a3b2c')[k % 2]))
    if A.get('glocke'): M = (np.array([0, J['chest'][1] - .2, ruecken - 1.15]), *E); out.append(lathe([(1.25, -1.3), (1.3, -1.15), (.98, -.5), (.85, .4), (.62, .85), (.02, 1.0)][::-1], 'plate', wc, M, seg=20, area=.06, col=A['glocke'], rost=-.2, inner=True, thick=.1)); out.append(lathe([(.1, .95), (.3, 1.05), (.3, 1.3), (.1, 1.4)][::-1], 'plate', wc, M, seg=10, area=.004, col=A['glocke']))
    if A.get('rucksack'):
        M = (np.array([0, J['chest'][1] - .3, ruecken - .75]), *E); out.append(slab([(-1.05, -1.5), (-1.15, .9), (-.8, 1.3), (.8, 1.3), (1.15, .9), (1.05, -1.5), (.7, -1.7), (-.7, -1.7)], .62, 'leather', wc, M, bevel=.22, area=.06, col=A['rucksack'], naht=True)); out.append(lathe([(.02, -1.4), (.42, -1.38), (.44, 1.38), (.02, 1.4)][::-1], 'cloth', wc, (M[0] + np.array([0, 1.75, 0]), E[1], E[0], -E[2]), seg=12, area=.03, col='#7a6d54', tex='wolle'))
    if A.get('schild'): schild(K, A, out)
    for s, k in (('.R', 'r'), ('.L', 'l')):
        if A.get(k): waffe(K, s, A[k], A, out)

def leute(art, A=None):
    """Bewohner, Heiler und Wachen: ein Körper mit einfacher Kleidung, wenige Dreiecke"""
    A = A or dict(
        mann=dict(g='male', age=.4, skin='middleage_caucasian_male', hair='short04', haircol='#3a2c22', bart=.5, bartcol='#33271e', rock='#5b4a36', hose='#3c3630', kn=.45, guertel=1),
        alter=dict(g='male', age=.95, skin='old_caucasian_male', hair='short01', haircol='#8d8780', bart=.9, bartcol='#857f78', rock='#4a4a42', hose='#39352f', kn=-.1, guertel=1, umhang='#3b3a33', muscle=.4),
        frau=dict(g='female', age=.3, skin='middleage_caucasian_female', hair='braid01', haircol='#4a3324', rock='#5c3f3a', kn=-.95, schuerze='#9a8d76', guertel=1, muscle=.45),
        magd=dict(g='female', age=.15, skin='young_caucasian_female', hair='rehmanpolanski_hair_bun_brown', haircol='#6b4a2c', rock='#48525a', kn=-.95, schuerze='#8a7f6c', guertel=1, muscle=.45),
        krank=dict(g='male', age=.6, skin='middleage_caucasian_male', haut='#c3c2a4', hair='short02', haircol='#2f2822', bart=.35, bartcol='#2c251f', rock='#8b8570', hose='#6b6455', kn=.1, decke='#6d5d47', muscle=.25, weight=.35),
        heilerin=dict(g='female', age=.3, skin='middleage_caucasian_female', hair='ponytail01', haircol='#3b2a20', rock='#3f5e45', kn=-1.0, schuerze='#b5aa90', guertel=1, umhang='#2f4a38', kurz=1, trim='#a08a4e', tasche=1, muscle=.5),
        wache=dict(g='male', age=.35, muscle=.8, skin='young_caucasian_male', hair=None, haircol='#3a2c22', rock='#2c4a4c', muster=1, hose='#35312c', kn=.35, guertel=1, helm=1, kette=1, brust=1, speer=1, bart=.4, bartcol='#3a2c22'))[art]
    K = Koerper(g=A['g'], age=A['age'], muscle=A.get('muscle', .6), weight=A.get('weight', .5), height=A.get('height', .55 if A['g'] == 'male' else .5), ideal=.7, race=A.get('race', 'caucasian'), extra=A.get('extra')); 
    if A.get('speer') or A.get('r'): faust(K, '.R')
    if A.get('l') or A.get('schild'): faust(K, '.L')
    J = K.J; P = K.P; g = lambda *b: W[:, [BI[x] for x in b]].sum(1); out = kopf(K, A['skin'], A.get('auge', 'brown'), 'eyebrow006' if A['g'] == 'male' else 'eyebrow002', haut=A.get('haut', '#dcb098'), hair=A.get('hair'), haircol=A['haircol'], bart=A.get('bart'), bartcol=A.get('bartcol', '#333'), area=A.get('kopf', .16), schmutz=A.get('dreck', 1.1), narbe=A.get('narbe'))
    lp = P[BM['joints']['oris01____tail']].mean(0)[1]; ny, hy = J['neck'][1], J['hips'][1]; ky = J['loleg.L'][1]; tors = ((g('spine', 'chest', 'clav.L', 'clav.R', 'hips', 'neck') > .5) | (((g('uparm.L') > .4) & (K.along('uparm.L', 'loarm.L') < .22)) | ((g('uparm.R') > .4) & (K.along('uparm.R', 'loarm.R') < .22)))) & (P[:, 1] < ny + .15) & (P[:, 1] > hy - .5); tx = dict(tex='leinen')
    st = dict(col=A['rock'], schmutz=1.8, **({'muster': 22} if A.get('muster') else {}), **tx); out.append(K.shell(tors, .16, 'cloth', smooth=12, area=.12, **st))
    for s in ('.L', '.R'):
        am = (g('uparm' + s, 'clav' + s, 'loarm' + s) > .35) & (K.along('uparm' + s, 'loarm' + s) > -.15) & (K.along('loarm' + s, 'hand' + s) < .88); ts = K.along('loarm' + s, 'hand' + s)
        out.append(K.shell(am, .17 + .07 * sm(.2, .8, ts), 'mail' if A.get('kette') else 'cloth', smooth=8, area=.05, **(dict(col='#6f7475') if A.get('kette') else st)))
        if A['g'] == 'male' or A['kn'] > 0: le = (g('upleg' + s, 'loleg' + s, 'hips') > .5) & (P[:, 1] < hy + .3) & (K.along('loleg' + s, 'foot' + s) < .75) & (P[:, 0] * (1 if s == '.L' else -1) > -.02); out.append(K.shell(le, .15, 'cloth', smooth=8, area=.05, col=A['hose'], **tx))
        out.append(K.tube('loleg' + s, 'foot' + s, .45, 1.0, 'leather', off=.15, area=.03, seg=12, rows=5, col='#3d2c20', schmutz=2.4)); out.append(schuh(K, s, area=.03, col='#35261b', schmutz=2.6))
    ye = ky - .2 + A['kn'] * (ky - J['foot.L'][1]) * (-1 if A['kn'] > 0 else 1) * (0 if A['kn'] > 0 else 1) + (A['kn'] if A['kn'] > 0 else 0) * 1.5
    out.append(K.skirt(hy + .8, ye, 'cloth', ease=.2, flare=.5 if A['g'] == 'male' else 1.0, folds=9, amp=.14, seg=36, rows=8, area=.14, inner=True, hem=.2, trim=A.get('trim') or '#2c241c', trimw=.05, **st))
    if A.get('schuerze'):
        r = K.skirt(hy + .92, ye + .9, 'cloth', ease=.50, flare=1.22, folds=9, amp=.0, seg=36, rows=7, area=.05, inner=True, **tx); V = r.V[:37 * 7].reshape(7, 37, 3); i = [int(x) % 36 for x in range(-6, 7)]; V = V[:, i]; w_ = r.W[:37 * 7].reshape(7, 37, -1)[:, i]; V[..., 2] += .05; out.append(grid(V, w_, 'cloth', .05, thick=.08, asp=1.0, flip=True, inner=True, col=A['schuerze'], schmutz=2.4, **tx))
    if A.get('guertel'): out += guertel(K, hy + 1.0, .32, '#36261a', off=.40)
    if A.get('tasche') or A['g'] == 'male' and not A.get('decke'): out += tasche(K, 1.1, hy + .3, .5, '#4a3322')
    if A.get('umhang'):
        c = umhang(K, A['umhang'], y1=ky + 1.0 if A.get('kurz') else -5.6, breit=2.3, trim=A.get('trim')); out.append(c)
    if A.get('decke') or A.get('umhang') and not A.get('fell'):
        th = np.linspace(0, 2 * np.pi, 37); rw = np.linspace(0, 1, 7)[:, None]; eng = .62 if A.get('rock') and A.get('kopf') else 1; R = .95 + 1.35 * eng * rw ** .7 + .10 * np.sin(th * 7) * rw; low = 1.6 if A.get('decke') else .75 if eng == 1 else .62; V = np.stack([np.sin(th) * R * (1 + .25 * rw), ny + .15 - low * rw ** 1.5 - .25 * np.cos(th) * (1 - rw) - .35 * np.abs(np.sin(th)) ** 4 * rw, J['neck'][2] - .1 + np.cos(th) * R * (.8 + .12 * rw)], -1); wd = np.zeros(V.shape[:2] + (len(BONES),)); ar = sm(.45, 1, np.abs(np.sin(th))) * rw * .55; wd[..., BI['chest']] = 1 - ar; wd[..., BI['clav.L']] = ar * (np.sin(th) > 0); wd[..., BI['clav.R']] = ar * (np.sin(th) <= 0)
        out.append(grid(V, wd, 'cloth', .07, thick=.1, closed=True, asp=3, flip=False, inner=True, col=A.get('decke') or A['umhang'], schmutz=1.6, tex='wolle'))
    if A.get('brust'):
        kz = tors & (P[:, 1] > J['spine'][1] - .05) & (P[:, 1] < ny - .02) & (abs(P[:, 0]) < abs(J['uparm.L'][0]) - .02) & (g('uparm.L', 'uparm.R') < .45); out.append(K.shell(kz, .34, 'leather', smooth=22, area=.09, lip=.12, minoff=.24, col='#3f2d20', naht=True))
        for s in ('.L', '.R'): out += schulter(K, s, '#5d6263', 2, 1.1)
    if A.get('helm'):
        hd = P[(g('head') > .8)]; cx, cz = 0, (hd[:, 2].max() + hd[:, 2].min()) / 2 - .05; top = hd[:, 1].max(); rx = (hd[:, 0].max() - hd[:, 0].min()) / 2 * .93 + .1; rz = 1.02; w = bw(1, head=1)[0]; M = (np.array([cx, top - .95, cz]), np.array([1., 0, 0]), np.array([0, 1., 0]), np.array([0, 0, 1.]))
        out.append(lathe([(1.62, -.28), (1.58, -.22), (1.02, .02), (.99, .3), (.86, .72), (.55, 1.04), (.2, 1.18), (.02, 1.2)][::-1], 'plate', w, M, seg=20, area=.07, sq=(rx, rz), col='#5d6263', rost=.05, inner=True, thick=.05))
        out.append(K.shell((g('head', 'neck') > .4) & (P[:, 1] < top - .75) & (P[:, 1] > ny - .2) & ~((P[:, 2] > J['head'][2] + .35) & (abs(P[:, 0]) < .66) & (P[:, 1] > lp - .42)), .10, 'mail', smooth=10, area=.05, col='#666b6c'))
    if A.get('speer'):
        M = hand_rahmen(K, '.R'); o, d, y, i = M; w = bw(1, hand_R=1)[0]; out.append(lathe([(.02, -8.5), (.13, -8.4), (.12, 9.5), (.02, 9.6)][::-1], 'wood', w, (o, i, y, d), seg=6, area=.02, col='#5a4330', len=8)); out.append(slab([(-.1, 0), (-.3, .7), (0, 2.4), (.3, .7), (.1, 0)], .07, 'plate', w, (o + y * 9.3, i, y, d), area=.012, col='#7d8385', rost=-.2))
    zusatz(K, A, out)
    return K, out

from besetzung import HELDEN
FIG = dict(veit=(veit, 1024, 13000))
for _a in ('mann', 'alter', 'frau', 'magd', 'krank', 'heilerin', 'wache'): FIG[_a] = ((lambda a: lambda: leute(a))(_a), 512, 4200)
for _a, _d in HELDEN.items(): FIG[_a] = ((lambda d: lambda: leute(None, d))(_d), 768, _d.get('ziel', 8000))
if __name__ == '__main__':
    name = sys.argv[1]; od = sys.argv[2] if len(sys.argv) > 2 else '/tmp/w'; os.makedirs(od, exist_ok=True); fn, at, zi = FIG[name]; K, parts = fn()
    gr = {'griff' + s[1]: dict(zip(('o', 'd', 'y', 'i'), [x.round(4).tolist() for x in hand_rahmen(K, s)])) for s in ('.L', '.R')}; print(name, build(parts, K.J, name, at, f'{od}/{name}.glb', extras=gr, ziel=zi), os.path.getsize(f'{od}/{name}.glb'))
