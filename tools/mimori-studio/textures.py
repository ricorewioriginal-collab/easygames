#!/usr/bin/env python3
"""Kachelbare Oberflächen (R Helligkeit, G Höhe, B Glanz) als senkrechter Streifen: mimori/assets/detail.webp"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
S = 512; R = np.random.default_rng(3); y, x = np.mgrid[0:S, 0:S] / S
def noise(s, seed=0): n = gf(np.random.default_rng(seed).standard_normal((S, S)), s, mode='wrap'); return (n - n.min()) / (n.max() - n.min())
def fbm(s, seed=0): return sum(noise(s / 2 ** i, seed + i) / 2 ** i for i in range(4)) / 1.875
st = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1)
def warp(a, sx, sy, seed): n = gf(np.random.default_rng(seed).standard_normal((S, S)), (sy, sx), mode='wrap'); return (n - n.min()) / (n.max() - n.min())
def grain(seed): return .6 * warp(0, 60, 1.6, seed) + .4 * warp(0, 90, 5, seed + 9)
def plain(): n = fbm(24, 1); return .97 + .06 * n, .5 + .02 * n, .5 + 0 * n
def planks():
    c, h = np.zeros((S, S)), np.zeros((S, S)); 
    for i in range(4):
        a, b = i * 128, (i + 1) * 128; g = grain(20 + i)[a:b]; off = [0, 256, 128, 384][i]; xx = (np.arange(S) + off) % S; tone = np.where(xx < 256, [.94, 1.05, .98, 1.08][i], [1.06, .92, 1.03, .96][i]); yy = np.arange(128)[:, None]; gap = np.minimum(np.minimum(yy, 127 - yy), np.minimum(xx % 256, 255 - xx % 256)[None]); e = st(0, 4, gap); c[a:b] = tone * (.80 + .36 * g) * (.45 + .55 * e); h[a:b] = e * .8 + .2 * g
    return c, h, .4 + .4 * h
def wood(): g = grain(50); r = .5 + .5 * np.sin((y * 9 + 1.6 * warp(0, 80, 30, 7)) * 2 * np.pi); return .84 + .2 * g + .1 * r, .6 * g + .3 * r, .5 + .2 * g
def fabric(): a = np.sin(x * 2 * np.pi * 64); b = np.sin(y * 2 * np.pi * 64); w = np.where((np.floor(x * 64) + np.floor(y * 64)) % 2 == 0, np.abs(a), np.abs(b)); return .93 + .09 * w * (.8 + .4 * noise(3, 4)), w, .2 + 0 * w
def carpet(): n = noise(1.6, 5); return .72 + .5 * n, n, 0 * n
def tiles(): u, v = (x * 4) % 1, (y * 4) % 1; d = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)); e = st(.015, .05, d); t = R.uniform(.94, 1.05, (4, 4))[(y * 4).astype(int), (x * 4).astype(int)]; return (.72 + .28 * e) * t, e, .3 + .7 * e
def plaster(): n = fbm(14, 8); return .95 + .09 * n, .3 * n + .15 * noise(2, 9), .3 + 0 * n
def dots(): u, v = (x * 6) % 1, (y * 6) % 1; o = lambda a, b: np.hypot(u - a, v - b); d = np.minimum(o(.25, .25), o(.75, .75)); e = st(.115, .10, d); return .98 + .12 * e, .5 + .1 * e, .3 + .3 * e
def brick(): r = np.floor(y * 8); u = (x * 4 + .5 * (r % 2)) % 1; v = (y * 8) % 1; d = np.minimum(np.minimum(u, 1 - u) * 2, np.minimum(v, 1 - v)); e = st(.04, .12, d); return (.7 + .3 * e) * (.9 + .2 * noise(6, 3)), e, .2 + 0 * e
def grass():
    h = np.zeros((S, S)); rr = np.random.default_rng(4)
    for _ in range(9000): a, b, l, t = rr.integers(S), rr.integers(S), rr.integers(8, 20), rr.normal(0, .5); i = np.arange(l); h[(b - i) % S, (a + (i * t).astype(int)) % S] = np.maximum(h[(b - i) % S, (a + (i * t).astype(int)) % S], .3 + .7 * i / l * rr.uniform(.6, 1))
    h = gf(h, .7, mode='wrap'); return .58 + .75 * h + .12 * noise(40, 3), h, 0 * h
def leaf(): n = noise(5, 11); m = noise(12, 12); return .74 + .28 * n + .26 * m, n, .2 + .2 * n
def terrazzo():
    c = np.ones((S, S)); rr = np.random.default_rng(6)
    for _ in range(420): a, b, r, t = *rr.integers(0, S, 2), rr.uniform(3, 9), rr.uniform(.72, 1.1); dx = np.minimum(abs(x * S - a), S - abs(x * S - a)); dy = np.minimum(abs(y * S - b), S - abs(y * S - b)); c[(np.abs(dx) ** 1.3 + np.abs(dy) ** 1.3) < r ** 1.3] = t
    return gf(c, .6, mode='wrap'), .5 + 0 * c, .9 + 0 * c
def cloud(): n = fbm(40, 14); return .93 + .1 * n, n, 0 * n
def metal(): n = warp(0, 70, .8, 15); return .92 + .14 * n, .3 * n, .9 + 0 * n
def stars():
    c = .94 + .06 * fbm(40, 2); rr = np.random.default_rng(8)
    for _ in range(26):
        a, b, r = rr.random(), rr.random(), rr.uniform(.008, .024); dx = (x - a + .5) % 1 - .5; dy = (y - b + .5) % 1 - .5; th = np.arctan2(dy, dx); c += 1.1 * st(1, .85, np.hypot(dx, dy) / (r * (.62 + .38 * np.cos(5 * th))))
    return c, .5 + 0 * c, .4 + 0 * c
def stone():
    P = np.random.default_rng(9).random((22, 2)); D = np.stack([np.hypot((x - a + .5) % 1 - .5, ((y - b + .5) % 1 - .5) * 1.4) for a, b in P]); q = np.sort(D, 0); i = D.argmin(0); e = st(.0, .035, q[1] - q[0]); t = np.random.default_rng(1).uniform(.8, 1.12, 22)[i]; n = fbm(9, 5); return (.42 + .58 * e) * t * (.82 + .3 * n), e * .8 + .2 * n, .25 * e
from kit import LAYERS
rows = []
for l in LAYERS: a, h, g = globals()[l](); rows.append(np.stack([np.clip(a / 2, 0, 1), np.clip(h, 0, 1), np.clip(g + 0 * a, 0, 1)], -1))
im = Image.fromarray((np.concatenate(rows) * 255).round().astype('u1')); im.save(sys.argv[1], quality=90, method=6); print(im.size)
