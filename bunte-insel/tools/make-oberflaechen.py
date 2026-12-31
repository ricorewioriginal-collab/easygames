#!/usr/bin/env python3
"""Bunte Insel – malt die kachelbaren Oberflächen (eigener Entwurf, keine fremden Bilder).
Ergebnis: texturen/oberflaechen.webp, je Zeile eine Oberfläche: links Helligkeit (128 = unverändert), rechts Höhe.
js/nextgen.js rechnet beim Laden daraus die Unebenheiten (Normalen). Aufruf: python3 bunte-insel/tools/make-oberflaechen.py [vorschau.png]"""
import sys, os
import numpy as np
from PIL import Image
S = 512
rng = np.random.default_rng(7)
Y, X = np.mgrid[0:S, 0:S] / S

def noise(cells, seed=0, cy=None):
    r = np.random.default_rng(1000 + seed); cy = cy or cells
    g = r.random((cy, cells)); fx = X * cells; fy = Y * cy
    ix = fx.astype(int); iy = fy.astype(int); u = fx - ix; v = fy - iy
    u = u * u * u * (u * (u * 6 - 15) + 10); v = v * v * v * (v * (v * 6 - 15) + 10)
    a = g[iy % cy, ix % cells]; b = g[iy % cy, (ix + 1) % cells]; c = g[(iy + 1) % cy, ix % cells]; d = g[(iy + 1) % cy, (ix + 1) % cells]
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v

def fbm(c, o=5, seed=0, cy=None):
    s = 0; w = 0; a = 1
    for i in range(o):
        if c * 2 ** i > S // 2: break
        s = s + a * noise(c * 2 ** i, seed + i * 17, cy and cy * 2 ** i); w += a; a *= .5
    return s / w

def warp(f, dx, dy):
    ix = ((X + dx) * S).astype(int) % S; iy = ((Y + dy) * S).astype(int) % S
    return f[iy, ix]

def voronoi(n, seed=0, jit=.42, asp=1):
    r = np.random.default_rng(2000 + seed); ny = max(1, int(round(n / asp)))
    px = (np.arange(n)[None] + .5 + (r.random((ny, n)) - .5) * 2 * jit) / n; py = (np.arange(ny)[:, None] + .5 + (r.random((ny, n)) - .5) * 2 * jit) / ny
    d1 = np.full((S, S), 9.); d2 = np.full((S, S), 9.); idd = np.zeros((S, S)); val = r.random((ny, n)); bx = np.zeros((S, S)); by = np.zeros((S, S))
    cx = (X * n).astype(int); cy = (Y * ny).astype(int)
    for oy in (-2, -1, 0, 1, 2):
        for ox in (-2, -1, 0, 1, 2):
            jx = cx + ox; jy = cy + oy; qx = px[jy % ny, jx % n] + (jx // n); qy = py[jy % ny, jx % n] + (jy // ny)
            dx = (X - qx) * n; dy = (Y - qy) * ny; d = np.hypot(dx, dy); m = d < d1
            d2 = np.where(m, d1, np.minimum(d2, d)); idd = np.where(m, val[jy % ny, jx % n], idd); bx = np.where(m, dx, bx); by = np.where(m, dy, by); d1 = np.where(m, d, d1)
    return d1, d2, idd, bx, by

ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
n01 = lambda a: (a - a.min()) / (a.max() - a.min() + 1e-9)

def bricks(nx, ny, gap, seed, round_=.12, off=.5):
    r = np.random.default_rng(3000 + seed); wob = (fbm(8, 4, seed) - .5) * .012; x = (X + wob) % 1; y = (Y + warp(wob, .3, .6)) % 1
    row = (y * ny).astype(int) % ny; fx = x * nx + (row % 2) * off; col = fx.astype(int) % nx; u = fx - np.floor(fx); v = y * ny - np.floor(y * ny)
    ex = np.minimum(u, 1 - u) / nx; ey = np.minimum(v, 1 - v) / ny; e = np.minimum(ex, ey); k = round_ / ny
    # runde Ecken
    ax = np.clip(k - ex, 0, None); ay = np.clip(k - ey, 0, None); e = np.where((ex < k) & (ey < k), k - np.hypot(ax, ay), e)
    idd = r.random((ny, nx))[row, col]
    return e, idd, u, v

def strokes(count, length, width, seed, ang=None, spread=.5, curve=.0):
    """viele kleine Striche/Blätter, später gemalte liegen oben: Höhe + Kennzahl + Längslage"""
    r = np.random.default_rng(4000 + seed); H = np.zeros((S, S)); I = np.zeros((S, S)); T = np.zeros((S, S)); C = np.zeros((S, S))
    for i in range(count):
        a = (ang if ang is not None else r.random() * 6.283) + (r.random() - .5) * 2 * spread; L = length * (.7 + .6 * r.random()); W = width * (.7 + .6 * r.random()); x0 = r.random() * S; y0 = r.random() * S; R = int(L / 2 + W + 2)
        yy, xx = np.mgrid[-R:R + 1, -R:R + 1]; c, s = np.cos(a), np.sin(a); u = (xx * c + yy * s) / (L / 2); v = (-xx * s + yy * c); v = v + curve * L * (u * u - .3); w = W * np.sqrt(np.clip(1 - np.abs(u) ** 1.6, 0, 1)) * (1 - .35 * (u + 1) / 2) + 1e-6
        m = (np.abs(u) < 1) & (np.abs(v) < w); h = i / count * .62 + .38 * (1 - (v / w) ** 2) * (.55 + .45 * (u + 1) / 2); iy = (yy + int(y0)) % S; ix = (xx + int(x0)) % S
        H[iy[m], ix[m]] = h[m]; I[iy[m], ix[m]] = r.random(); T[iy[m], ix[m]] = ((u + 1) / 2)[m]; C[iy[m], ix[m]] = np.abs(v / w)[m]
    return H, I, T, C

def out(alb, h):
    """alb um 1 (0.35 … 1.65), h 0…1"""
    return np.clip(alb, .0, 1.99) / 2, n01(h)

def gras():
    H, I, T, C = strokes(5200, 44, 3.4, 1, curve=.12); big = fbm(4, 4, 5)
    return out((.58 + .62 * H + .22 * (I - .5) + .20 * T) * (.90 + .24 * big), H + .15 * big)
def sand():
    w = (fbm(4, 4, 9) - .5) * .16; r = np.sin((Y + w) * 2 * np.pi * 14 + 3 * fbm(6, 3, 12)) * .5 + .5; g = np.random.default_rng(5).random((S, S)); f = fbm(16, 5, 3); d1, _, i, _, _ = voronoi(26, 4)
    peb = (i > .93) * ss(.34, .18, d1); return out(.90 + .13 * r + .12 * (g - .5) + .16 * (f - .5) - .10 * peb + peb * i * .1, r * .5 + f * .35 + g * .05 + peb * .5)
def asphalt():
    d1, d2, i, _, _ = voronoi(72, 7); st = ss(.52, .2, d1); f = fbm(4, 5, 21); cr = np.abs(fbm(3, 5, 31) - .5); c = ss(.010, .0, cr) * ss(.45, .6, fbm(3, 2, 77))
    return out(.86 + .30 * st * (i - .35) + .30 * (f - .5) - .42 * c, st * (.5 + .5 * i) * .6 + f * .25 - c * .7)
def pflaster():
    d1, d2, i, bx, by = voronoi(9, 11, .30); e = d2 - d1 + (fbm(16, 4, 3) - .5) * .06; m = ss(.05, .22, e); f = fbm(16, 5, 15)
    return out((.50 + .52 * m) * (.84 + .30 * i) + .20 * (f - .5) - .06 * (by) * m, m * (.75 + .15 * i) + .16 * f * m + m * .10 * (1 - d1))
def platten():
    e, i, u, v = bricks(3, 3, .0, 5, .10); e = e * 3; m = ss(.012, .055, e); f = fbm(8, 6, 25); cr = ss(.012, .0, np.abs(fbm(4, 5, 91) - .5)) * (i > .55)
    return out((.56 + .46 * m) * (.90 + .20 * i) + .26 * (f - .5) - .20 * cr * m, m * (.8 + .1 * i) + .14 * f - .2 * cr * m)
def putz():
    H, I, T, C = strokes(900, 120, 16, 31, spread=3.2); f = fbm(8, 6, 41); g = fbm(64, 3, 8)
    return out(.93 + .10 * (H - .5) + .16 * (f - .5) + .08 * (g - .5), .5 * H + .3 * f + .25 * g)
def ziegel():
    e, i, u, v = bricks(4, 8, .0, 9, .10); e = e * 8; m = ss(.03, .13, e); f = fbm(16, 5, 33); g = fbm(64, 3, 5); ch = ss(.62, .75, fbm(24, 3, 71)) * .3
    return out(np.where(m > .5, (.76 + .42 * i) + .26 * (f - .5) + .12 * (g - .5), 1.22 + .2 * (f - .5)) * (.62 + .38 * np.abs(m * 2 - 1)) + .06 * (1 - v) * m, m * (.72 + .18 * i) + .16 * f + .08 * g - ch * m)
def holz():
    ny = 5; r = np.random.default_rng(6); row = (Y * ny).astype(int); v = Y * ny - row; off = r.random(ny)[row]; br = r.random(ny)[row]
    g = np.zeros((S, S))
    for k in range(ny):
        kx = r.random(); ky = (k + .3 + .4 * r.random()) / ny; w = (fbm(3, 4, 50 + k, 24) - .5); dy = np.abs(Y - ky); dx = np.minimum(np.abs(X - kx), 1 - np.abs(X - kx)); kn = np.exp(-((dx * 14) ** 2 + (dy * 26) ** 2)); ring = np.sin((Y * 150 + w * 26 + kn * 9)) * .5 + .5; g = np.where(row == k, ring * (1 - kn * .4) - kn * .9, g)
    fine = noise(8, 61, 256); e = np.minimum(v, 1 - v); m = ss(.015, .075, e); jx = np.abs(((X + off) % 1) - .5); m = m * ss(.002, .008, jx); nail = ss(.010, .006, np.hypot(jx - .03, (np.minimum(np.abs(v - .25), np.abs(v - .75))) / ny))
    return out((.34 + .66 * m) * (.82 + .26 * br + .20 * (g - .5) + .22 * (fine - .5)) - .4 * nail, m * (.75 + .12 * br) + .10 * g + .06 * fine - .1 * nail)
def schindeln():
    nx, ny = 6, 8; r = np.random.default_rng(8); best = np.zeros((S, S)); alb = np.zeros((S, S))
    # von oben nach unten: jede Reihe deckt die nächste zu, untere Kante rund; v=0 oben
    f = fbm(16, 5, 44); lines = noise(128, 3, 8)
    for k in range(ny + 1, -2, -1):
        y = Y * ny - k; o = .5 * (k % 2); fx = X * nx + o; c = np.floor(fx).astype(int) % nx; u = fx - np.floor(fx) - .5; val = r.random((ny, nx))[k % ny][c]
        edge = 1.32 - 1.0 * np.abs(u) ** 2.6 * 1.9; m = (y > -.05) & (y < edge) & (np.abs(u) < .478); hh = .25 + .75 * np.clip((y + .05) / 1.35, 0, 1) - 1.1 * ss(edge - .10, edge, y) * .35 - .25 * ss(.36, .48, np.abs(u)); a = (.78 + .40 * val) * (.70 + .42 * np.clip(y / 1.2, 0, 1)) * (1 - .30 * ss(edge - .12, edge, y))
        sh = (y >= edge) & (y < edge + .28); alb = np.where(sh, alb * (.45 + .55 * np.clip((y - edge) / .28, 0, 1)), alb); best = np.where(m, hh, best); alb = np.where(m, a, alb)
    alb = np.where(alb == 0, .4, alb); return out(alb + .18 * (f - .5) + .16 * (lines - .5), best + .10 * f + .06 * lines)
def fels():
    dx = (fbm(3, 5, 61) - .5) * .30; dy = (fbm(3, 5, 62) - .5) * .30; d1, d2, i, bx, by = voronoi(4, 21, .45, .7); fac = .5 + .5 * (bx * np.cos(i * 40) + by * np.sin(i * 40)); fac = warp(fac, dx, dy); ii = warp(i, dx, dy); e = warp(d2 - d1, dx, dy)
    rid = warp(1 - np.abs(fbm(4, 6, 95) * 2 - 1), dx * .5, dy * .5); st = np.sin((Y + dy * .8) * 2 * np.pi * 7 + 4 * fbm(3, 3, 88)) * .5 + .5; f = fbm(8, 6, 81); d3, d4, i2, bx2, by2 = voronoi(11, 23, .45, .7); f2 = warp(.5 + .5 * (bx2 * np.cos(i2 * 40) + by2 * np.sin(i2 * 40)), dy, dx)
    cr = ss(.05, .0, e); h = n01(.60 * fac + .20 * f2 + .28 * f + .16 * st + .22 * rid - .16 * cr); return out(.52 + .72 * h + .24 * (f - .5) + .12 * (ii - .5) - .10 * cr, h)
def rinde():
    w = (fbm(4, 5, 101) - .5) * .22; f = np.abs(np.modf(((X + w) * 9 + (fbm(9, 3, 111, 3) - .5) * 1.3) % 1)[0] - .5) * 2; c = ss(.05, .6, f); br = np.abs(((Y * 7 + fbm(6, 3, 121) * 3) % 1) - .5) * 2; c = c * (.5 + .5 * ss(.02, .22, br)); g = fbm(32, 4, 5)
    return out(.50 + .62 * c + .26 * (g - .5), c + .22 * g)
def laub():
    H, I, T, C = strokes(1500, 50, 15, 41, spread=3.2); rib = ss(.10, .0, C) * .16; vein = (np.sin(T * 40 + C * 9) * .5 + .5) * .06
    return out(.46 + .74 * H + .30 * (I - .5) - rib + vein, H - rib * .4)
def metall():
    e, i, u, v = bricks(2, 2, 0, 77, .06, 0); e = e * 2; m = ss(.006, .022, e); r = np.minimum(np.abs(u - .06), np.abs(u - .94)); q = np.minimum(np.abs(v - .06), np.abs(v - .94)); nx = np.abs(((u * 6) % 1) - .5); riv = ss(.020, .012, np.hypot(r, np.abs(((v * 5) % 1) - .5) / 5)); g = noise(4, 5, 200); f = fbm(6, 5, 7)
    return out((.60 + .42 * m) * (.94 + .10 * i) + .07 * (g - .5) + .14 * (f - .5) + .10 * riv, m * .7 + .35 * riv + .03 * g)
def stoff():
    n = 40; a = np.sin(X * 2 * np.pi * n) ; b = np.sin(Y * 2 * np.pi * n); ck = ((X * n * 2).astype(int) + (Y * n * 2).astype(int)) % 2; h = np.where(ck, np.abs(a), np.abs(b)); f = fbm(6, 5, 19)
    return out(.80 + .26 * h + .16 * (f - .5), h * .8 + .2 * f)
def quader():
    e, i, u, v = bricks(2, 4, .0, 13, .13); e = e * 4; m = ss(.02, .12, e); f = fbm(8, 6, 55); rid = 1 - np.abs(fbm(8, 5, 65) * 2 - 1)
    return out((.50 + .52 * m) * (.84 + .30 * i) + .28 * (f - .5) - .10 * rid ** 4, m * (.72 + .16 * i) + .22 * f - .12 * rid ** 5)
def schnee():
    f = fbm(4, 6, 201); g = np.random.default_rng(15).random((S, S)); return out(.93 + .12 * (f - .5) + .05 * (g > .985), f + .02 * g)

LAYERS = [gras, sand, asphalt, pflaster, platten, putz, ziegel, holz, schindeln, fels, rinde, laub, metall, stoff, quader, schnee]
if __name__ == '__main__':
    im = np.zeros((S * len(LAYERS), S * 2), np.uint8)
    for k, f in enumerate(LAYERS):
        a, h = f(); im[k * S:(k + 1) * S, :S] = np.clip(a * 255, 0, 255); im[k * S:(k + 1) * S, S:] = np.clip(h * 255, 0, 255)
    d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'texturen'); os.makedirs(d, exist_ok=True); p = os.path.join(d, 'oberflaechen.webp')
    Image.fromarray(im).convert('RGB').save(p, quality=82, method=6); print(len(LAYERS), 'Oberflächen,', os.path.getsize(p) // 1024, 'KB')
    if len(sys.argv) > 1:
        o = Image.new('L', (8 * 300, 2 * 300))
        for k in range(len(LAYERS)): o.paste(Image.fromarray(im[k * S:(k + 1) * S, :S]).resize((300, 300)), (k % 8 * 300, k // 8 * 300))
        o.save(sys.argv[1])
