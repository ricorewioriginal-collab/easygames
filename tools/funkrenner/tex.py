"""Straßen-Oberflächen der sechs Welten (kachelbar, 1024 px = Straßenbreite × Straßenbreite): Farbe + Leuchten, Relief + Rauheit. Dazu Boden-Texturen (Poly Haven CC0, aus anmacha-quest-rpg)."""
import numpy as np, os
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gf
N = 1024; Z = '../../funkrenner/daten/'; Y, X = np.mgrid[0:N, 0:N] / N
H = lambda h: np.array([int(h[i:i+2], 16) / 255 for i in (1, 3, 5)])
def rau(fr, seed, o=5):
    r = np.random.RandomState(seed); out = 0; a = 1
    for k in range(o):
        n = fr * 2 ** k
        if n > N // 2: break
        g = r.rand(n, n); g = np.pad(g, ((0, 1), (0, 1)), 'wrap'); u, v = X * n, Y * n; i, j = u.astype(int), v.astype(int); f, h = u - i, v - j; f = f*f*(3-2*f); h = h*h*(3-2*h); out = out + a * ((g[j, i]*(1-f)+g[j, i+1]*f)*(1-h)+(g[j+1, i]*(1-f)+g[j+1, i+1]*f)*h); a *= .5
    return (out - out.min()) / (out.max() - out.min())
def voro(P, warp=0, seed=1):
    w = warp * (rau(6, seed) - .5), warp * (rau(6, seed + 1) - .5); Q = np.concatenate([P + [a, b] for a in (-1, 0, 1) for b in (-1, 0, 1)]); d, i = cKDTree(Q).query(np.stack([X + w[0], Y + w[1]], -1).reshape(-1, 2), k=2, workers=-1); return d[:, 0].reshape(N, N), (d[:, 1] - d[:, 0]).reshape(N, N), (i[:, 0] % len(P)).reshape(N, N)
def gitter(nx, ny, jit, seed, vers=True):
    r = np.random.RandomState(seed); return np.array([((i + .5 + (.5 * (j % 2) if vers else 0) + jit * (r.rand() - .5)) / nx % 1, (j + .5 + jit * (r.rand() - .5)) / ny) for j in range(ny) for i in range(nx)])
def mix(a, b, k): return a + (b - a) * np.clip(k, 0, 1)[..., None]
def speichern(n, h, col, rough, em=None, st=6):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * st; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * st; l = np.sqrt(dx*dx + dy*dy + 1); nm = np.stack([-dx / l * .5 + .5, dy / l * .5 + .5, rough], -1); im = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); im(col).save(Z + f'weg-{n}.webp', quality=84, method=6); im(nm).save(Z + f'weg-{n}-n.webp', quality=82, method=6)
    if em is not None: im(em).resize((512, 512), Image.LANCZOS).save(Z + f'weg-{n}-e.webp', quality=80, method=6)
tint = lambda i, seed, a: (1 - a / 2 + a * np.random.RandomState(seed).rand(int(i.max()) + 1))[i][..., None]
kante = np.minimum(X, 1 - X)
def dschungel():
    d, e, i = voro(gitter(5, 6, .55, 3), .05); f = np.clip(e / .022, 0, 1); n = rau(8, 2, 6); h = f ** .5 * (.7 + .3 * np.random.RandomState(4).rand(30)[i]) + n * .25; st = mix(H('#7d755f'), H('#c2b797'), n)*tint(i, 5, .35); m = np.clip((.62 - f * .5 + (rau(5, 8) - .5) * 1.1 + np.clip(.16 - kante, 0, 1) * 3 - .3) * 3, 0, 1); speichern('dschungel', h + m * .25 * rau(64, 5, 2), mix(st * (.45 + .55 * f[..., None]), mix(H('#2f5a1c'), H('#7fb53a'), rau(32, 6, 4)), m), .72 + .25 * m - .1 * f)
def korallen():
    P = gitter(9, 9, .25, 5); d, e, i = voro(P, .02); f = np.clip(e / .012, 0, 1); n = rau(10, 3, 6); pal = np.stack([H(c) for c in ('#e9d8ae', '#dcc592', '#7fc7c0', '#f0e6cc', '#e7a58c')])[np.random.RandomState(2).choice(5, 81, p=[.36, .3, .12, .16, .06])]; sand = np.clip((rau(4, 9) - .52) * 5, 0, 1); rip = .5 + .5 * np.sin((Y * 22 + rau(4, 11) * 3) * 6.283); speichern('korallen', mix(f[..., None] ** .5 + n[..., None] * .15, (.9 + rip * .16)[..., None], sand)[..., 0], mix(pal[i] * (.55 + .45 * f[..., None]) * (.8 + .3 * n[..., None]), H('#f0dcae') * (.85 + .15 * rip[..., None] + .12 * (n[..., None] - .5)), sand), .5 + .4 * sand)
def himmel():
    n = rau(4, 1, 6); ad = np.exp(-np.abs(rau(5, 7, 5) - .5) * 38); c = mix(H('#e9ecf6'), H('#ffffff'), n); c = mix(c, H('#a9b4d6'), ad * .55); u, v = (X * 4) % 1, (Y * 4) % 1; fu = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)); f = np.clip(fu / .02, 0, 1); r = np.hypot(u - .5, v - .5); sch = ((X * 4).astype(int) + (Y * 4).astype(int)) % 2; c = c * np.where(sch, 1, .9)[..., None]
    g = ((np.abs(kante - .055) < .009) | (np.abs(kante - .08) < .003) | ((np.abs(r - .3) < .012) & (sch == 1)) | ((np.abs(np.abs(u - .5) + np.abs(v - .5) - .17) < .012) & (sch == 1))).astype(float); g = gf(g, 1); speichern('himmel', f * .5 + g * .35, mix(c * (.7 + .3 * f[..., None]), H('#eab036'), g), mix(np.full((N, N, 1), .2) + n[..., None] * .1, np.array([.28]), g)[..., 0], None, 4)
def zauber():
    d, e, i = voro(gitter(7, 8, .7, 6), .05); f = np.clip(e / .02, 0, 1); n = rau(9, 4, 6); c = mix(H('#3d3560'), H('#8478b4'), n) * tint(i, 3, .4) * (.4 + .6 * f[..., None]); r = np.hypot(X - .5, Y - .5); a = np.arctan2(Y - .5, X - .5); ru = np.clip(1 - np.minimum.reduce([np.abs(r - .3), np.abs(r - .245), np.abs(np.abs(np.cos(a * 3)) * r - .2) + (r > .245) * 1.0, np.abs(kante - .06)]) / .0045, 0, 1); tick = ((np.abs(r - .2725) < .014) & (np.abs(np.sin(a * 12)) < .16)).astype(float); ru = np.clip(gf(np.maximum(ru, tick), 1.2) * (.35 + .9 * rau(8, 12)), 0, 1); mo = np.clip((rau(6, 15) - .6) * 5, 0, 1) * (1 - f * .6); c = mix(c, H('#2f8a78'), mo); em = H('#46f0ff') * ru[..., None]; speichern('zauber', f ** .5 + n * .2 - ru * .2, c, .62 + .2 * n, em)
def neon():
    u, v = (X * 3) % 1, (Y * 2) % 1; fu = np.minimum(np.minimum(u, 1 - u) / 1, np.minimum(v, 1 - v) * 1.5); f = np.clip(fu / .012, 0, 1); n = rau(10, 6, 6); pf = np.clip((rau(4, 3, 4) - .5) * 5, 0, 1); c = mix(H('#12162a'), H('#2a3152'), n) * (.5 + .5 * f[..., None]); sp = np.minimum(np.abs(X - 1 / 3), np.abs(X - 2 / 3)); l1 = np.clip(1 - sp / .006, 0, 1) * (((Y * 4) % 1) < .55); l2 = np.clip(1 - np.abs(kante - .035) / .008, 0, 1); l3 = np.clip(1 - np.abs(((Y * 1) + np.abs(X - .5) * .5) % 1 - .3) / .006, 0, 1) * (np.abs(X - .5) < .13); em = H('#ff3dc8') * gf(l2, 1)[..., None] + H('#19f0ff') * gf(l1, 1)[..., None] + H('#7a5cff') * gf(l3, 1)[..., None] * .8; speichern('neon', f * .4 + n * .05, c, .42 - .34 * pf + .1 * n, em, 5)
def glut():
    q = 6; P = np.array([((i + .5 * (j % 2) + .25) / q, (j + .5) / 6) for j in range(6) for i in range(q)]); d, e, i = voro(P, .025); f = np.clip(e / .02, 0, 1); n = rau(9, 8, 6); R = np.random.RandomState(9).rand(36); gl = np.clip((rau(4, 21, 4) - .42) * 3.5, 0, 1); c = mix(H('#1e1a20'), H('#5a4c4c'), n) * tint(i, 7, .45) * (.35 + .65 * f[..., None]); k = (1 - f) ** 1.5 * gl; hof = gf(k, 9) * 1.3; em = mix(H('#ff3a08') * np.ones((N, N, 1)), H('#ffc04a'), k) * np.clip(k + hof * .7, 0, 1)[..., None]; speichern('glut', f ** .6 * (.7 + .5 * R[i]) + n * .22, c, .8 - .2 * n, em)
for f in (dschungel, korallen, himmel, zauber, neon, glut): f()
Q = '../../anmacha-quest-rpg/assets/tex/'
for a, b in (('grass', 'gras'), ('sand', 'sand'), ('rock', 'fels'), ('forest', 'wald'), ('slate', 'asphalt')):
    for k in 'dn': im = Image.open(Q + f'{a}_{k}.webp').convert('RGB').resize((512, 512), Image.LANCZOS); im.save(Z + f'boden-{b}{"-n" if k == "n" else ""}.webp', quality=80, method=6)
# Rauschtextur für Wasser, Wolken, Nebel (4 Kanäle verschiedener Feinheit)
im = np.stack([rau(4, 31, 6), rau(8, 32, 5), rau(16, 33, 4)], -1); Image.fromarray((im * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS).save(Z + 'rauschen.webp', quality=88, method=6)
print(sum(os.path.getsize(Z + f) for f in os.listdir(Z) if f.endswith('webp')) // 1024, 'KB')
