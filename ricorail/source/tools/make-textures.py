#!/usr/bin/env python3
"""Baut die Oberflächen des Train Simulators: je Schicht ein WebP 1024x512 (links Graustufen-Farbe, rechts Normal-xy + Rauheit).
Quellen: CC0-Texturen (Poly Haven / ambientCG) aus aeru/ und anmacha-kart/, der Rest ist hier selbst erzeugt.
Aufruf: python3 make-textures.py   (schreibt ../../assets/tex/*.webp)"""
import os
import numpy as np
from PIL import Image
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
OUT = os.path.join(R, 'ricorail/assets/tex'); N = 512
rs = np.random.RandomState(11)
Y, X = np.mgrid[0:N, 0:N] / N

def load(p, size=N, rgb=False):
    im = Image.open(os.path.join(R, p)).convert('RGB' if rgb else 'L').resize((size, size), Image.LANCZOS)
    return np.asarray(im, float) / 255
def norm(a, contrast=1.0, mean=0.5):
    """Beleuchtungsverlauf entfernen, Mittelwert 0,5"""
    f = np.fft.fft2(a); k = np.fft.fftfreq(N) * N; kx, ky = np.meshgrid(k, k)
    low = np.exp(-(kx**2 + ky**2) / 8.0); low[0, 0] = 1
    lf = np.real(np.fft.ifft2(f * low)); a = a - (lf - lf.mean()) * 0.8
    s = a.std() or 1
    return np.clip(mean + (a - a.mean()) * min(contrast * 0.17 / s, 6), 0.02, 0.98)
def blur(a, s):
    k = np.fft.fftfreq(N); kx, ky = np.meshgrid(k, k)
    return np.real(np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * (np.pi * s)**2 * (kx**2 + ky**2))))
def nrm(h, k):
    """Höhe -> Normal (x nach rechts, y nach oben)"""
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k
    l = np.sqrt(dx**2 + dy**2 + 1); return -dx / l * .5 + .5, dy / l * .5 + .5
def noise(sc, seed=0):
    r = np.random.RandomState(seed).rand(N, N); b = blur(r, sc); return (b - b.min()) / (b.max() - b.min())
def save(name, g, nx, ny, rough):
    left = np.repeat(np.clip(g, 0, 1)[..., None], 3, 2); right = np.dstack([nx, ny, np.broadcast_to(rough, (N, N))])
    im = Image.fromarray((np.clip(np.hstack([left, right]), 0, 1) * 255 + .5).astype('uint8'))
    im.save(os.path.join(OUT, name + '.webp'), quality=82, method=6)
    print(name, os.path.getsize(os.path.join(OUT, name + '.webp')) // 1024, 'kB')
def photo(name, col, nor, rough, contrast=1.0, nk=1.0):
    g = norm(load(col), contrast); n = load(nor, rgb=True)
    save(name, g, (n[..., 0] - .5) * nk + .5, (n[..., 1] - .5) * nk + .5, np.clip(rough + (g - .5) * .3, 0, 1))
K, A = 'anmacha-kart/assets/tex/', 'aeru/assets/tex/'

def voronoi(n, seed, jit=.9):
    """kachelbares Voronoi: (Abstand F1, F2, Zell-Id)"""
    r = np.random.RandomState(seed); pts = []
    for j in range(n):
        for i in range(n): pts.append(((i + .5 + (r.rand() - .5) * jit) / n, (j + .5 + (r.rand() - .5) * jit) / n))
    f1 = np.full((N, N), 9.); f2 = f1.copy(); idx = np.zeros((N, N), int)
    for q, (px, py) in enumerate(pts):
        dx = np.abs(X - px); dy = np.abs(Y - py); dx = np.minimum(dx, 1 - dx); dy = np.minimum(dy, 1 - dy); d = np.sqrt(dx**2 + dy**2)
        m = d < f1; f2 = np.where(m, f1, np.minimum(f2, d)); idx = np.where(m, q, idx); f1 = np.where(m, d, f1)
    return f1 * n, f2 * n, idx, n * n

def ballast(n=26, seed=5):
    f1, f2, idx, m = voronoi(n, seed, 1.0); r = np.random.RandomState(seed + 1)
    e = np.clip((f2 - f1) * 2.2, 0, 1); hh = r.rand(m)[idx]; tx = (r.rand(m) - .5)[idx]; ty = (r.rand(m) - .5)[idx]
    h = np.sqrt(e) * (.5 + .5 * hh) + (tx * np.cos(X * n * 6.28 * .3) + ty * np.sin(Y * n * 6.28 * .3)) * .1 * e
    col = (.32 + .34 * r.rand(m)[idx]) * (.35 + .65 * np.sqrt(e)) + (noise(.8, 3) - .5) * .12
    # Facetten: jede Schotterkante leicht gekippt
    nx, ny = nrm(blur(h, .8), 5.); nx += tx * .45 * e; ny += ty * .45 * e
    return col, h, nx, ny

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    photo('grass', K + 'gras.webp', K + 'gras_n.webp', .92, 1.15)
    photo('forest', K + 'wald.webp', K + 'wald_n.webp', .95, 1.1)
    photo('rock', K + 'fels.webp', K + 'fels_n.webp', .85, 1.1, 1.2)
    photo('dirt', K + 'erde.webp', K + 'erde_n.webp', .95, 1.0)
    photo('sand', K + 'sand.webp', K + 'sand_n.webp', .92, .8)
    photo('snow', K + 'schnee.webp', K + 'schnee_n.webp', .6, .35)
    photo('asphalt', K + 'asphalt.webp', K + 'asphalt_n.webp', .85, .7)
    photo('slabs', K + 'platten.webp', K + 'platten_n.webp', .8, .8)
    photo('cobble', K + 'pflaster.webp', K + 'pflaster_n.webp', .75, 1.0)
    photo('wall', K + 'mauer.webp', K + 'mauer_n.webp', .9, 1.0)
    photo('plaster', A + 'plaster_d.webp', A + 'plaster_n.webp', .9, .35)
    photo('wood', K + 'holz.webp', K + 'holz_n.webp', .8, .9)
    photo('bark', A + 'bark_d.webp', A + 'bark_n.webp', .95, 1.1, 1.3)
    # Schotter pur
    c, h, nx, ny = ballast(); save('ballast', c + .08, nx, ny, np.full((N, N), .93))
    # Gleisbett: 3,0 m quer (u) x 1,8 m laengs (v) = 3 Betonschwellen
    bed = c.copy(); bx, by = nx.copy(), ny.copy(); ro = np.full((N, N), .93)
    # Bremsstaub zwischen den Schienen
    mid = np.exp(-((X - .5) / .2)**6); bed *= 1 - .22 * mid
    for k in range(3):
        cy = (k + .5) / 3; hw = (.135 - .035 * np.exp(-((X - .5) / .12)**4)) / 1.8  # Taille der Betonschwelle
        inside = (np.abs(Y - cy) < hw) & (np.abs(X - .5) < 1.3 / 3)
        edge = np.clip((hw - np.abs(Y - cy)) * 1.8 / .03, 0, 1) * np.clip((1.3 / 3 - np.abs(X - .5)) * 3 / .03, 0, 1)
        conc = .60 + (noise(1.2, 8 + k) - .5) * .18 + (noise(9, 20 + k) - .5) * .25 - .16 * mid * .6
        stones = (noise(3.2, 40 + k) > .71) & (np.abs(np.abs(X - .5) - .24) > .04)   # einzelne Steine auf der Schwelle
        m = inside & ~stones
        bed = np.where(m, conc * (.72 + .28 * edge), bed); ny2 = .5 + np.sign(cy - Y) * (1 - edge) * .3
        by = np.where(m, ny2, by); bx = np.where(m, .5, bx); ro = np.where(m, .8, ro)
        sh = (~inside) & (np.abs(Y - cy) < hw + .02) & (np.abs(X - .5) < 1.32 / 3); bed = np.where(sh, bed * .55, bed)
        for u in (.5 - .7535 / 3, .5 + .7535 / 3):   # Schienenbefestigung (Rippenplatte, Spannklemmen)
            p = (np.abs(Y - cy) < .085 / 1.8) & (np.abs(X - u) < .19 / 3); bed = np.where(p, .2 + (noise(1, 60) - .5) * .1, bed); ro = np.where(p, .6, ro)
            q = (np.abs(np.abs(X - u) - .13 / 3) < .035 / 3) & (np.abs(Y - cy) < .06 / 1.8); bed = np.where(q, .34, bed)
    save('bed', bed + .06, bx, by, ro)
    # Beton (Bahnsteigkante, Bruecken)
    g = .5 + (noise(1, 1) - .5) * .16 + (noise(14, 2) - .5) * .22; pores = noise(1.6, 3) > .78; g = np.where(pores, g * .8, g)
    for q in (0., .5): g = np.where(np.abs(Y - q) < .003, g * .7, g)
    nx, ny = nrm(blur(g, .8), 2.); save('concrete', g, nx, ny, np.full((N, N), .85))
    # Klinker: 8 x 16 Steine Laeuferverband
    rows, cols = 16, 6; row = np.floor(Y * rows).astype(int); fx = X * cols + (row % 2) * .5; col = np.floor(fx).astype(int) % cols
    u, v = fx % 1, Y * rows % 1; rnd = rs.rand(rows, cols)[row, col]
    e = np.minimum(np.minimum(u, 1 - u) * (N / cols), np.minimum(v, 1 - v) * (N / rows)); m = np.clip((e - 1.2) / 1.6, 0, 1)
    g = (.36 + .26 * rnd + (noise(1.2, 9) - .5) * .2) * m + .68 * (1 - m); nx, ny = nrm(m * .8 + noise(1.2, 9) * .2, 1.6)
    save('brick', g, nx, ny, .88 - .1 * m)
    # Dachziegel
    rows, cols = 12, 14; v = Y * rows % 1; row = np.floor(Y * rows).astype(int); u = X * cols % 1; col = np.floor(X * cols).astype(int)
    h = np.abs(np.sin(u * np.pi)) * .6 + v * .7; rnd = rs.rand(rows, cols)[row, col]
    g = (.40 + .16 * rnd + .14 * np.abs(np.sin(u * np.pi)) + (noise(1.5, 12) - .5) * .16) * np.clip(1.25 - (v < .12) * .75, 0, 1); nx, ny = nrm(blur(h, .8), 3.)
    save('tiles', g, nx, ny, np.full((N, N), .8))
    # Trapezblech
    u = X * 10 % 1; h = np.clip(np.minimum(u, 1 - u) * 5 - .6, 0, 1); g = .52 + (noise(18, 13) - .5) * .12 - .1 * (h < .05); nx, ny = nrm(blur(np.broadcast_to(h, (N, N)), 1.2), 3.)
    save('metal', g, nx, ny, .45 + (noise(8, 14) - .5) * .3)
    # Getreidereihen
    u = X * 14 % 1; g = .5 + .16 * np.cos(u * 6.283) + (noise(1.1, 15) - .5) * .5 + (noise(5, 16) - .5) * .2; nx, ny = nrm(blur(g, .9), 2.4); save('crop', g, nx, ny, np.full((N, N), .95))
