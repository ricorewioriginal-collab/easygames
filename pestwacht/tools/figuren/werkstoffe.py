"""Pestwacht · Werkstoffe der Welt: 16 nahtlose Schichten als Bildstreifen (Farbe; Relief xy + Rauheit). Quellen: Poly Haven und ambientCG, CC0.
Mauerwerk, Pflaster, Schindeln, Stroh und Blätter sind daraus selbst zusammengesetzt. Aufruf: python3 werkstoffe.py <ausgabe>"""
import sys, os, numpy as np
from PIL import Image, ImageFilter
A = os.environ.get('TEXDATEN', '/tmp/a'); E = A + '/env/package/asset/'; F = A + '/tex/'; S = 512; rng = np.random.default_rng(11)
def im(f, s=S, c='RGB'): return np.asarray(Image.open(f).convert(c).resize((s, s), Image.LANCZOS), float) / 255
def gray(a): return a.mean(2)
def blur(a, r):
    k = np.fft.fftfreq(a.shape[0])[:, None] ** 2 + np.fft.fftfreq(a.shape[1])[None] ** 2; g = np.exp(-2 * (np.pi * r) ** 2 * k)
    return np.real(np.fft.ifft2(np.fft.fft2(a, axes=(0, 1)) * (g if a.ndim == 2 else g[..., None]), axes=(0, 1)))
def noise(f, o=4, seed=0):
    r = np.random.default_rng(seed); out = 0; a = 1
    for k in range(o): n = f * 2 ** k; g = r.random((n, n)); g = np.pad(g, 2, 'wrap'); z = np.asarray(Image.fromarray((g * 255).astype('u1')).resize(((n + 4) * S // n,) * 2, Image.BICUBIC), float) / 255; p = 2 * S // n; out = out + a * z[p:p + S, p:p + S]; a *= .5
    return (out - out.min()) / (out.max() - out.min())
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def norm(h, k): return np.stack([-(np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k], 2)
def ncomb(f, k=1): n = im(f) * 2 - 1; return n[..., :2] * k
Y, X = np.mgrid[0:S, 0:S] / S
rock = im(E + 'rock_05_2k_jpg/rock_05_diff_2k.jpg'); rockn = ncomb(E + 'rock_05_2k_jpg/rock_05_nor_2k.jpg'); moss = im(E + 'mossy_rock_2k_jpg/mossy_rock_diff_2k.jpg'); mossn = ncomb(E + 'mossy_rock_2k_jpg/mossy_rock_nor_2k.jpg'); erde = im(E + 'forrest_ground_03_2k_jpg/forrest_ground_03_diff_2k.jpg'); erden = ncomb(E + 'forrest_ground_03_2k_jpg/forrest_ground_03_nor_2k.jpg')
L = []
def naht(a, w=14):
    """Ränder angleichen, damit die Kachel ohne sichtbare Linie wiederholt"""
    a = np.array(a, float)
    for ax in (0, 1):
        b = np.moveaxis(a, ax, 0); m = (b[0] + b[-1]) / 2; d0, d1 = m - b[0], m - b[-1]
        for i in range(w): k = (1 - i / w) ** 2; b[i] += d0 * k; b[-1 - i] += d1 * k
    return a
def add(c, n, r, tint=(1, 1, 1), sat=1):
    c, n = naht(c), naht(n); g = c.mean(2, keepdims=True); c = np.clip((g + (c - g) * sat) * np.array(tint), 0, 1); L.append((c, np.clip(n, -1, 1), np.broadcast_to(np.clip(r, 0, 1), (S, S))))
def zellen(pts, jit=0):
    """nächste und zweitnächste Zelle, nahtlos"""
    d1 = np.full((S, S), 9.); d2 = d1.copy(); i1 = np.zeros((S, S), int); wx = X + (noise(6, 2, 5) - .5) * jit; wy = Y + (noise(6, 2, 6) - .5) * jit
    for i, (px, py, ax, ay) in enumerate(pts):
        dx = (wx - px + .5) % 1 - .5; dy = (wy - py + .5) % 1 - .5; d = np.sqrt((dx * ax) ** 2 + (dy * ay) ** 2); k = d < d1; d2 = np.where(k, d1, np.minimum(d2, d)); i1 = np.where(k, i, i1); d1 = np.where(k, d, d1)
    return d1, d2, i1
def steine(rows, per, ax, ay, jit, fuge, seed, runden=.10):
    r = np.random.default_rng(seed); P = []
    for y in range(rows):
        n = per + r.integers(-1, 2); x = r.random()
        w = r.uniform(.6, 1.4, n); w /= w.sum(); c = np.cumsum(w) - w / 2 + x
        for k in range(n): P.append((c[k] % 1, (y + .5 + r.uniform(-.12, .12)) / rows, ax, ay))
    d1, d2, i = zellen(P, jit); e = d2 - d1; h = sm(fuge * .4, fuge + runden, e); return h, i, r.random(len(P)), sm(fuge * .5, fuge * 1.3, e)
n1, n2 = noise(4, 5, 1), noise(12, 4, 2)
# 0 Bruchsteinmauer
h, i, z, m = steine(7, 5, 1, 1.45, .035, .025, 3); g = z[i]; c = np.roll(rock, 97, 0) * (.62 + .55 * g)[..., None]; c = c * (1 - .3 * sm(.5, .8, noise(3, 4, 9)))[..., None]; mo = (sm(.55, .8, n1) * .45)[..., None]; c = c * (1 - mo) + moss * mo; mort = np.array([.40, .36, .31]) * (.6 + .6 * n2)[..., None]; c = c * m[..., None] + mort * (1 - m[..., None]); hh = h * .9 + gray(rock) * .25 + n2 * .1
add(c * (.55 + .45 * blur(h, 2))[..., None], norm(hh, 5) + rockn * .5 * m[..., None], .80 + .15 * n2, (.86, .88, .92), .55)
# 1 Lehmputz, fleckig mit Rissen
p = im(F + 'wall.plaster-white_0.png'); ri = np.clip(1 - np.abs(noise(5, 4, 21) - .5) * 40, 0, 1) * sm(.45, .6, noise(3, 3, 22)); ab = sm(.66, .72, noise(5, 5, 23)); c = p * np.array([1.12, 1.0, .82]) * (.72 + .5 * n1)[..., None]; c = c * (1 - .55 * ri)[..., None] * (1 - ab)[..., None] + np.array([.40, .30, .21]) * (.7 + .5 * n2)[..., None] * ab[..., None]
add(c, norm(-ri * .4 - ab * .8 + n2 * .35, 4) + ncomb(F + 'wall.plaster-clay_1.png') * .6, .92 - .05 * n2, (.96, .95, .92), .9)
# 2 Balkenholz (Maserung entlang v)
w = np.rot90(im(E + 'Wood027_2K-JPG/Wood027_2K_Color.jpg')); g = gray(w); g = (g - g.mean()) / g.std(); sp = np.clip(1 - np.abs(noise(9, 2, 31).repeat(1, 0) - .5) * 30, 0, 1); str_ = np.repeat(noise(32, 3, 33)[:1], S, 0); c = np.array([.33, .26, .20]) * (1 + .22 * g + .5 * (str_ - .5) + .3 * (n1 - .5))[..., None]; add(c, norm(g * .10 + str_ * 1.0, 3.2), .82 + .1 * str_)
# 3 Bretter senkrecht
b = np.rot90(im(E + 'brown_planks_04_2k_jpg/brown_planks_04_diff_2k.jpg')); bn = im(E + 'brown_planks_04_2k_jpg/brown_planks_04_nor_2k.jpg') * 2 - 1; bn = np.rot90(bn); add(b * (.7 + .5 * n1)[..., None], np.stack([-bn[..., 1], bn[..., 0]], 2), .85 - .1 * n2, (.74, .70, .66), .7)
# 4 Schindeln
def reihen(rows, per, seed, src, srcn, dick=1.0):
    r = np.random.default_rng(seed); H = np.zeros((S, S)); C = np.zeros((S, S, 3)); N = np.zeros((S, S, 2))
    for y in range(rows):
        w = r.uniform(.7, 1.3, per); w = np.cumsum(w / w.sum()); off = r.random(); lo = np.concatenate([[0], w[:-1]]); xx = (X + off) % 1; k = np.minimum(np.searchsorted(w, xx), per - 1); tief = r.uniform(-.22, .1, per)[k]; ab_ = r.uniform(.55, 1.2, per)[k]; t = (Y * rows - y); t = (t + rows / 2) % rows - rows / 2; ed = np.minimum(xx - lo[k], w[k] - xx); inn = (t >= -.05) & (t < 1.22 + tief) & (ed > .004)
        hh = (.35 + .65 * (t / 1.2)) * dick - .12 * (ed < .012); vv = inn & (hh > 0); sh = r.random(per)[k]; ix = ((X + sh) % 1 * (S - 1)).astype(int); iy = ((Y + sh * .7) % 1 * (S - 1)).astype(int); neu = vv & ((t < 1.22 + tief))
        C[neu] = (src[iy, ix] * ab_[..., None])[neu]; H[neu] = hh[neu]
    return H, C
H, C = reihen(6, 8, 5, np.rot90(im(F + 'floor.walnut_0.png')) * 1.5, None); H2 = blur(H, .6); mo = (sm(.52, .75, noise(4, 5, 41)) * .6)[..., None]; C = C * (.45 + .55 * sm(-.05, .3, H - blur(H, 7) + .12))[..., None]; C = C * (1 - mo) + moss * .75 * mo; add(C, norm(H2 + gray(C) * .25, 5), .84, (.80, .80, .82), .8)
# 5 Stroh
r5 = np.zeros((S, S)); 
for k in range(5200): x, y, l, d = rng.integers(0, S), rng.integers(0, S), rng.integers(30, 90), rng.uniform(-.14, .14); t = np.arange(l); r5[(y + t) % S, ((x + t * d) % S).astype(int)] = rng.random()
r5 = blur(r5, .55); stf = (Y * 4) % 1; H = r5 * .8 + stf * .8; add(np.array([.52, .43, .27])[None, None] * (.35 + 1.1 * r5 + .45 * (n1 - .5) + .2 * stf - .1)[..., None], norm(H, 3), .95 + 0 * r5, (.86, .84, .82), .75)
# 6 Matsch und 7 Pflaster im Matsch
pf = sm(.56, .40, n1); add(erde * (.62 + .35 * n2)[..., None] * (1 - .42 * pf)[..., None], (erden * 1.3 + norm(n2 * .5 + n1 * 1.2, 4)) * (1 - pf * .85)[..., None], .92 - .5 * pf, (.62, .56, .50), .85)
h, i, z, m = steine(9, 9, 1, 1.1, .03, .018, 13, .075); g = z[i]; tief = sm(.30, .62, noise(3, 4, 14) * .8 + g * .35); m2 = m * tief; c = np.roll(rock, 200, 1) * (.55 + .5 * g)[..., None] * (.45 + .55 * h)[..., None]; er = erde * np.array([.55, .49, .43]) * (.7 + .5 * n2)[..., None]; c = c * m2[..., None] + er * (1 - m2)[..., None]; add(c, norm(h * tief * 1.0 + n2 * .15, 5) + rockn * .4 * m2[..., None] + erden * .7 * (1 - m2)[..., None], .62 + .28 * (1 - m2) - .3 * (1 - m2) * sm(.5, .3, n1), (.88, .89, .92), .55)
# 8 karges Gras
gr = im(E + 'aerial_grass_rock_2k_jpg/aerial_grass_rock_diff_2k.jpg'); add(gr * (.55 + .5 * n2)[..., None], ncomb(E + 'aerial_grass_rock_2k_jpg/aerial_grass_rock_nor_2k.jpg'), .93 + 0 * n1, (.56, .60, .52), .55)
# 9 Quader (behauener Stein)
rows, H, idx = 4, np.zeros((S, S)), np.zeros((S, S)); r = np.random.default_rng(17); 
for y in range(rows):
    n = 3; w = r.uniform(.75, 1.25, n); w = np.cumsum(w / w.sum()); off = (y % 2) * .17 + r.random() * .1; xx = (X + off) % 1; k = np.minimum(np.searchsorted(w, xx), n - 1); lo = np.concatenate([[0], w[:-1]])[k]; t = Y * rows - y; ed = np.minimum(np.minimum(xx - lo, w[k] - xx), np.minimum(t, 1 - t) / rows) + (noise(16, 3, 50) - .5) * .008; q = (t >= 0) & (t < 1); H[q] = sm(.002, .020, ed)[q]; idx[q] = r.random(n)[k][q]
c = np.roll(rock, 31, 1) * (.75 + .35 * idx)[..., None] * (.35 + .65 * H)[..., None]; mo = (sm(.62, .85, n1) * .4)[..., None]; add(c * (1 - mo) + moss * mo, norm(H * .9 + n2 * .15, 5) + rockn * .55, .78 + .15 * n2, (.95, .96, 1.0), .42)
# 10 Eisen, 11 Leinwand, 12 Dielen, 13 Rinde, 14 Laub (Karte), 15 Kram: Fell/Heu dunkel
me = im(E + 'Metal009_2K-JPG/Metal009_2K_Color.jpg'); ru = im(F + 'floor.concrete_0.png'); k = sm(.45, .7, noise(5, 5, 61))[..., None]; add(me * .42 * (1 - k) + ru * .9 * k, norm(noise(9, 4, 62) * .5, 3), .45 + .45 * k[..., 0])
ln = gray(im(F + 'fabric.linen_0.png')); ln = (ln - ln.mean()) / ln.std(); add(np.array([.60, .54, .43]) * (1 + .1 * ln + .5 * (n1 - .5) - .25 * sm(.6, .8, noise(3, 5, 71)))[..., None], ncomb(F + 'fabric.linen_1.png') * .8 + norm(noise(5, 3, 72) * 1.4, 3), .93 + 0 * n1)
add(im(E + 'WoodFloor041_2K-JPG/WoodFloor041_2K_Color.jpg') * (.75 + .4 * n1)[..., None], ncomb(E + 'WoodFloor041_2K-JPG/WoodFloor041_2K_Normal.jpg'), .72 + .15 * n2, (.80, .76, .72), .8)
add(im(E + 'bark_brown_02_2k_jpg/bark_brown_02_diff_2k.jpg'), ncomb(E + 'bark_brown_02_2k_jpg/bark_brown_02_nor_2k.jpg') * 1.2, .9 + 0 * n1, (.66, .64, .62), .7)
LA = np.zeros((S, S, 3)); al = np.zeros((S, S)); r = np.random.default_rng(81)
for k in range(230):
    cx, cy = .5 + r.normal(0, .19), .5 + r.normal(0, .19); a = r.random() * 6.3; l = r.uniform(.045, .075); u = (X - cx) * np.cos(a) + (Y - cy) * np.sin(a); v = -(X - cx) * np.sin(a) + (Y - cy) * np.cos(a); t = u / l; br = l * .42 * np.clip(1 - np.abs(t) ** 2.2, 0, 1) * (1 - .25 * t); q = (np.abs(t) < 1) & (np.abs(v) < br); LA[q] = (np.array([.20, .27, .13]) * r.uniform(.5, 1.5) * (1 + np.array([r.uniform(0, .5), 0, 0])))[None] * (1 - .4 * (np.abs(v) < .0025))[q][:, None]; al[q] = 1
L.append((np.where(al[..., None] > 0, LA, [0, 0, 0]) , norm(blur(LA.mean(2), 1), 4), np.full((S, S), .8)))
add(np.array([.36, .30, .20]) * (.3 + 1.3 * np.rot90(r5) + .4 * (n1 - .5))[..., None], norm(np.rot90(r5), 3), .95 + 0 * n1)
for s, o in ((512, 'welt'), (256, 'welt-klein')):
    c = Image.fromarray((np.concatenate([l[0] for l in L]) * 255 + .5).astype('u1')); n = Image.fromarray((np.clip(np.concatenate([np.concatenate([l[1] * .5 + .5, l[2][..., None]], 2) for l in L]), 0, 1) * 255 + .5).astype('u1'))
    if s != S: c = c.resize((s, s * len(L)), Image.LANCZOS); n = n.resize((s, s * len(L)), Image.LANCZOS)
    c.save(f'{sys.argv[1]}/{o}-farbe.webp', quality=80, method=6); n.save(f'{sys.argv[1]}/{o}-relief.webp', quality=80, method=6)
print(len(L), [os.path.getsize(f'{sys.argv[1]}/{f}') for f in sorted(os.listdir(sys.argv[1]))])
