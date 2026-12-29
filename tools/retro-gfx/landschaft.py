#!/usr/bin/env python3
"""Setzt die vorgerenderten Bausteine (/tmp/env, aus umwelt.js) zu Kulissen, Bodentexturen und Bodenkanten zusammen → retro-suite/gfx/tapir/"""
import json, os, random, sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
E = '/tmp/env/'; I = json.load(open(E + 'index.json')); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../retro-suite/gfx/', os.environ.get('SPIEL', 'tapir'), '')
C = {}; H = 330
def col(h): return np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float)
def spr(n, f=0):
    if (n, f) not in C:
        q = I[n]; im = Image.open(E + n + '.png').convert('RGBA'); f0 = f % q['a']['a'][1]; C[(n, f)] = im.crop((f0 * q['w'], 0, (f0 + 1) * q['w'], q['h']))
    return C[(n, f)]
class Layer:
    def __init__(s, w, seed, haze, d, warm='#ffffff', h=H): s.w, s.h, s.im, s.r, s.hz, s.d, s.warm = w, h, Image.new('RGBA', (w, h)), random.Random(seed), col(haze), d, col(warm) / 255
    def put(s, n, x, y, sc=1, f=0, rot=0, flip=False, d=None, lum=1, tint=None, crop=0):   # x,y = Fußpunkt Mitte
        im = spr(n, f)
        if crop: im = im.crop((0, 0, im.width, im.height - crop))
        if flip: im = im.transpose(0)
        if rot: im = im.rotate(rot, Image.BICUBIC, expand=True)
        if sc != 1: im = im.resize((max(1, round(im.width * sc)), max(1, round(im.height * sc))), Image.LANCZOS)
        a = np.asarray(im).astype(float); al = (a[..., 3] > 118); c = a[..., :3] * lum * s.warm
        if tint is not None: g = c.mean(2, keepdims=True); c = c * .45 + g / 150 * col(tint) * .55 * 1.1
        d = s.d if d is None else d; c = c * (1 - d) + s.hz * d; o = np.dstack([np.clip(c, 0, 255), al * 255]).astype('uint8'); im = Image.fromarray(o); X = round(x - im.width / 2) % s.w; Y = round(y - im.height)
        for q in (X, X - s.w): s.im.paste(im, (q, Y), im)
    def leaves(s, x0, x1, y0, y1, n, sc, dark=.35, light=1.15, kinds=('blatt', 'blatt', 'wedel', 'busch'), tint=None, down=False):
        L = sorted([(s.r.random(), s.r.uniform(x0, x1), s.r.uniform(y0, y1)) for _ in range(n)])
        for z, x, y in L: k = s.r.choice(kinds); s.put(k, x, y + 26 * sc, sc * s.r.uniform(.7, 1.15), s.r.randrange(3), s.r.uniform(-60, 60) + (180 if down and s.r.random() < .4 else 0), s.r.random() < .5, lum=dark + (light - dark) * z, tint=tint)
    def fill(s, y, c, lum=1): d = ImageDraw.Draw(s.im); d.rectangle((0, y, s.w, s.h), fill=tuple(np.clip(col(c) * lum * (1 - s.d) + s.hz * s.d, 0, 255).astype(int)) + (255,))
    def shade(s, top=1.12, bot=.62, y0=40, y1=300):   # Licht von oben, unten dunkler
        a = np.asarray(s.im).astype(float); g = np.interp(np.arange(s.h), [y0, y1], [top, bot])[:, None, None]; a[..., :3] = np.clip(a[..., :3] * g, 0, 255); s.im = Image.fromarray(a.astype('uint8'))
    def save(s, n, q=24): p = s.im.convert('RGBA'); a = np.asarray(p).copy(); a[a[..., 3] == 0] = 0; quant(Image.fromarray(a)).save(OUT + n + '.webp', lossless=True, quality=100, method=6)
def quant(im, n=128):   # wenige Farben wie auf dem Modul, spart viel Platz
    a = np.asarray(im)[..., 3]; q = im.convert('RGB').quantize(n, method=Image.MEDIANCUT, dither=Image.FLOYDSTEINBERG).convert('RGB'); o = np.dstack([np.asarray(q), a]); o[a == 0] = 0; return Image.fromarray(o)
def noise(w, h, cx, cy, seed):   # kachelbares Rauschen
    r = np.random.RandomState(seed); g = r.rand(cy, cx); y, x = np.mgrid[0:h, 0:w]; fx, fy = x / w * cx, y / h * cy; ix, iy = fx.astype(int), fy.astype(int); tx, ty = fx - ix, fy - iy; tx, ty = tx*tx*(3-2*tx), ty*ty*(3-2*ty); G = lambda i, j: g[j % cy, i % cx]
    return (G(ix, iy)*(1-tx)+G(ix+1, iy)*tx)*(1-ty)+(G(ix, iy+1)*(1-tx)+G(ix+1, iy+1)*tx)*ty
def fbm(w, h, c, seed, o=4): return sum(noise(w, h, c * 2**i * (w // h if w > h else 1), c * 2**i, seed + i) * .5**i for i in range(o)) / sum(.5**i for i in range(o))
def cells(w, h, n, seed, jit=.9):   # kachelbares Zellmuster → Steine: (Abstand Mitte, Randabstand, Kennung)
    r = np.random.RandomState(seed); cx, cy = n * w // h, n; P = [((i + .5 + (r.rand() - .5) * jit) * w / cx, (j + .5 + (r.rand() - .5) * jit) * h / cy, r.rand()) for j in range(cy) for i in range(cx)]; y, x = np.mgrid[0:h, 0:w]; d1 = np.full((h, w), 1e9); d2 = d1.copy(); k = np.zeros((h, w))
    for px, py, v in P:
        dx = np.abs(x - px); dx = np.minimum(dx, w - dx); dy = np.abs(y - py); dy = np.minimum(dy, h - dy); d = np.hypot(dx, dy * 1.15); c = d < d1; d2 = np.where(c, d1, np.minimum(d2, d)); k = np.where(c, v, k); d1 = np.where(c, d, d1)
    return d1, d2 - d1, k
def lit(hf, c, st=2.2, amb=.42, spec=0):   # Höhenfeld beleuchten
    gx = (np.roll(hf, -1, 1) - np.roll(hf, 1, 1)) * st; gy = (np.roll(hf, -1, 0) - np.roll(hf, 1, 0)) * st; n = np.dstack([-gx, -gy, np.ones_like(hf)]); n /= np.linalg.norm(n, axis=2, keepdims=True); L = np.array([-.5, -.65, .57]); l = np.clip(n @ L, 0, 1); o = c * (amb + l * 1.15)[..., None]
    if spec: o += (np.clip(n @ np.array([-.3, -.45, .84]), 0, 1) ** 24 * spec)[..., None]
    return o
def tex(kind, seed):
    w, h = 512, 256; f = fbm(w, h, 4, seed); g = fbm(w, h, 24, seed + 9, 3)
    if kind == 'erde':
        d, e, k = cells(w, h, 7, seed); st = np.clip(e / 7, 0, 1) * (k > .45); hf = f * 9 + st ** .6 * 5 + g * 2.4; c = np.where((st > .25)[..., None], col('#9a8a74') * (.75 + k[..., None] * .4), col('#8a5a30') * (.72 + f[..., None] * .6)); r = np.abs(noise(w, h, 10, 5, seed + 40) - .5); rt = np.clip(1 - r / .025, 0, 1); hf += rt * 3.2; c = np.where((rt > .25)[..., None], col('#6a4022'), c)
    elif kind == 'rinde':
        y, x = np.mgrid[0:h, 0:w]; wv = noise(w, h, 6, 4, seed) * 26; z = np.abs(((y + wv) / h * 12) % 1 - .5) * 2; f2 = noise(w, h, 12, 64, seed + 3); hf = z ** .5 * 6 + f2 * 5 + g * 1.4; c = col('#8a5c34') * (.55 + f2[..., None] * .75); ms = noise(w, h, 14, 7, seed + 5) + g * .2; c = np.where((ms > .74)[..., None], col('#5a8a2a') * (.7 + g[..., None] * .6), c)
    elif kind == 'quader':
        y, x = np.mgrid[0:h, 0:w]; row = y // 32; bx = (x + (row % 2) * 32) % 64; by = y % 32; e = np.minimum(np.minimum(bx, 63 - bx), np.minimum(by, 31 - by)); k = np.random.RandomState(seed).rand(8, 8)[row % 8, ((x + (row % 2) * 32) // 64) % 8]; hf = np.clip(e / 3.2, 0, 1) * 5 + f * 5 + g * 2.6; gl = (k > .72) * (np.abs(np.hypot(bx - 32, (by - 16) * 1.0) - 9) < 1.7); hf -= gl * 3; c = col('#b09a72') * (.66 + k[..., None] * .3 + f[..., None] * .3); c = np.where((e < 1.6)[..., None], c * .35, c); ms = noise(w, h, 16, 8, seed + 7) + g * .25; c = np.where((ms > .78)[..., None], col('#5c8426') * (.7 + g[..., None] * .7), c)
    elif kind == 'hoehle':
        d, e, k = cells(w, h, 5, seed, 1); hf = np.clip(e / 16, 0, 1) ** .55 * 11 + f * 7 + g * 2; c = col('#4a7288') * (.6 + k[..., None] * .35 + f[..., None] * .3); sp = noise(w, h, 40, 20, seed + 8); c = np.where((sp > .93)[..., None], col('#7affe0'), c)
    elif kind == 'basalt':
        d, e, k = cells(w, h, 5, seed, .8); hf = np.clip(e / 9, 0, 1) ** .6 * 8 + f * 6 + g * 3; c = col('#5c4046') * (.6 + k[..., None] * .4 + f[..., None] * .3); o = lit(hf, c); gl = np.clip(1 - e / 4.2, 0, 1) * (noise(w, h, 8, 4, seed + 6) > .46); o = o * (1 - gl[..., None]) + (col('#ff7a1a') * 1.1 + gl[..., None] * np.array([0, 90, 40])) * gl[..., None]; return o
    elif kind == 'sand':
        y, x = np.mgrid[0:h, 0:w]; rp = np.sin((y + noise(w, h, 8, 4, seed) * 40) / h * 6.283 * 14); d, e, k = cells(w, h, 6, seed); st = np.clip(e / 7, 0, 1) * (k > .7); hf = rp * .28 + st * 4 + f * 9 + g * 2; c = np.where((st > .25)[..., None], col('#5a8a90'), col('#c8a870') * (.65 + f[..., None] * .5)) * np.array([.72, .95, 1.0])
    return lit(hf, c, spec=60 if kind == 'hoehle' else 0)
def small(a, w, h): return Image.fromarray(np.clip(a, 0, 255).astype('uint8')).resize((w, h), Image.LANCZOS)
def ground(name, kind, seed, top):
    quant(small(tex(kind, seed), 256, 128).convert('RGBA'), 64).save(OUT + 'boden_' + name + '.webp', lossless=True, method=6); L = Layer(512, seed, '#000000', 0, h=48); top(L); L.save('kante_' + name)
# ---------- Bodenkanten: Grundlinie bei y=20, Überhang nach unten ----------
def k_gras(t1, t2, extra):
    def f(L):
        a = np.zeros((48, 512, 4), 'uint8'); r = np.random.RandomState(L.w); n = noise(512, 48, 40, 4, 5)[24]; n2 = noise(512, 48, 96, 4, 9)[24]
        for x in range(512):
            b = int(27 + n[x] * 8 + n2[x] * 4)
            for y in range(18, b): k = (y - 18) / (b - 18); c = col(t2) * (1 - k) + col(t1) * k * .8; a[y, x] = (*np.clip(c * (.86 + .28 * r.rand()) * (1.15 if y < 20 else 1), 0, 255), 255)
        L.im = Image.fromarray(a)
        for i in range(74): L.put('gras', i * 7 + L.r.uniform(-3, 3), 22 + L.r.uniform(0, 4), L.r.uniform(.5, .78), i, L.r.uniform(-14, 14), L.r.random() < .5, lum=L.r.uniform(.8, 1.12))
        for i in range(58): L.put('gras', i * 9 + L.r.uniform(-3, 3), 41 + L.r.uniform(-3, 3), L.r.uniform(.45, .7), i, 180 + L.r.uniform(-25, 25), lum=L.r.uniform(.6, .85))
        extra(L)
    return f
def k_moos(L):   # Baumkronen: dicke Rinde mit Blättern
    k_gras('#3a7a4a', '#9ae07a', lambda L: [L.put('blatt', L.r.uniform(0, 512), 34 + L.r.uniform(-4, 6), L.r.uniform(.22, .32), i, L.r.uniform(-50, 50), L.r.random() < .5, lum=L.r.uniform(.8, 1.2)) for i in range(26)])(L)
def k_stein(L):
    a = np.zeros((48, 512, 4), 'uint8'); f = fbm(512, 64, 8, 3)[8:56]; r = np.random.RandomState(2)
    for x in range(512):
        bx = x % 64; e = min(bx, 63 - bx)
        for y in range(18, 34):
            c = col('#d8c094') * (.8 + f[y, x] * .5) * (1.25 if y < 20 else 1 if y < 29 else .62); c = c * .45 if e < 1 or y == 33 else c * (1.12 if e < 3 and bx < 32 else .85 if e < 3 else 1); a[y, x] = (*np.clip(c, 0, 255), 255)
    L.im = Image.fromarray(a)
    for i in range(20): x = L.r.uniform(0, 512); [L.put('gras', x + j * 6, 22 + L.r.uniform(0, 3), L.r.uniform(.35, .55), j, L.r.uniform(-14, 14)) for j in range(L.r.randrange(1, 5))]
    for i in range(16): L.put('blatt', L.r.uniform(0, 512), 41, L.r.uniform(.2, .28), i, -90 + L.r.uniform(-30, 30), lum=.9)
def k_fels(c1, c2, glow=None):
    def f(L):
        a = np.zeros((48, 512, 4), 'uint8'); n = noise(512, 48, 32, 4, 5)[24]; n2 = noise(512, 48, 90, 4, 8)[24]; g = fbm(512, 64, 16, 7)[8:56]; r = np.random.RandomState(4)
        for x in range(512):
            t = int(19.4 - n2[x] * 2.4); b = int(25 + n[x] * 9 + n2[x] * 5)
            for y in range(t, b): k = (y - t) / (b - t); c = (col(c2) * (1 - k) ** 1.6 + col(c1) * (1 - (1 - k) ** 1.6)) * (.75 + g[y, x] * .55) * (1.3 if y == t else 1); a[y, x] = (*np.clip(c, 0, 255), 255)
        L.im = Image.fromarray(a)
        if glow: glow(L)
    return f
def g_grotte(L):
    for i in range(16): L.put('leuchtpilz', L.r.uniform(0, 512), 23, L.r.uniform(.14, .24), i)
    for i in range(7): L.put('kristall', L.r.uniform(0, 512), 23, L.r.uniform(.12, .19), i)
def g_vulkan(L):
    a = np.asarray(L.im).copy(); n = noise(512, 48, 60, 12, 77); m = (np.abs(n - .5) < .05) & (a[..., 3] > 0); a[m] = (255, 170, 40, 255); L.im = Image.fromarray(a)
def k_sand(L):
    k_fels('#a88a58', '#ffeab0')(L)
    for i in range(14): L.put('koralle', L.r.uniform(0, 512), 24, L.r.uniform(.12, .2), i)
    for i in range(10): L.put('tang', L.r.uniform(0, 512), 24, L.r.uniform(.07, .11), i)
# ---------- Kulissen ----------
def sky(name, stops, sun=None, extra=None, clouds=None, seed=1):
    w, h = 480, 270; ys = np.linspace(0, len(stops) - 1, h); s = np.array([col(c) for c in stops]); a = np.stack([np.interp(ys, range(len(stops)), s[:, k]) for k in range(3)], 1)[:, None, :].repeat(w, 1); y, x = np.mgrid[0:h, 0:w]
    if clouds: f = fbm(960, 270 * 2, 4, seed, 5)[:h, :w]; m = np.clip((f - .5) * 5, 0, 1) * np.clip(1.25 - np.abs(y - clouds[1]) / clouds[2], 0, 1); sh = np.clip((np.roll(f, -5, 0) - f) * 9 + .55, 0, 1)[..., None]; a = a * (1 - m[..., None] * .8) + (col(clouds[0]) * (.55 + .5 * sh)) * m[..., None] * .8
    if sun: d = np.hypot(x - sun[0], y - sun[1]); a += (np.clip(1 - d / sun[2], 0, 1) ** 2)[..., None] * col(sun[3]) * .75; a = np.where((d < sun[4])[..., None], col(sun[3]) * 1.05, a)
    im = Image.fromarray(np.clip(a, 0, 255).astype('uint8')).convert('RGBA')
    if extra: extra(im)
    quant(im, 160).save(OUT + 'himmel_' + name + '.webp', lossless=True, method=6)
def dschungel():
    sky('dschungel', ['#2a78b0', '#6ec0d8', '#d8f0c0', '#f8f0b0'], (350, 70, 170, '#fff8c0', 17), clouds=('#ffffff', 70, 90))
    L = Layer(720, 1, '#a8d8b8', .62)
    for i in range(9): L.put('fels', i * 80 + 20, 268 + L.r.uniform(-10, 10), L.r.uniform(1.2, 2), i, tint='#4a8a5a')
    L.leaves(0, 720, 190, 262, 170, .8)
    for i in range(12): x = i * 60 + L.r.uniform(-18, 18); y = L.r.uniform(150, 200); L.put('palmstamm', x, 330, 1 - (y - 150) / 330, i); palm(L, x + (14 if i % 2 else -14) * .4 + (32 if i % 2 == 0 else -32) * .8, y - 62, .62)
    L.leaves(0, 720, 250, 330, 90, .9, .3, .9); L.shade(1.05, .85); L.save('dschungel1')
    L = Layer(960, 2, '#8cc8a0', .32, '#fff8e0')
    for i in range(10): L.put('duenn', i * 96 + L.r.uniform(-24, 24), 322, 1.05, i)
    L.leaves(0, 960, 0, 34, 80, .95, .35, .9, down=True); L.leaves(0, 960, 228, 300, 170, .9)
    for i in range(9): x = i * 107 + L.r.uniform(-24, 24); L.put('palmstamm', x, 326, .9, i); palm(L, x + (34 if i % 2 == 0 else -34), 96, .9)
    for i in range(16): L.put('farn', L.r.uniform(0, 960), 300, L.r.uniform(.9, 1.3), i)
    L.fill(300, '#1a4a20'); L.shade(1.1, .7); L.save('dschungel2')
    L = Layer(1200, 3, '#5a9a70', .10, '#fff4d8')
    for i in range(6): L.put('stamm', i * 200 + L.r.uniform(-40, 40), 330, L.r.uniform(.95, 1.1), i, flip=i % 2)
    for i in range(12): L.put('ranke', L.r.uniform(0, 1200), L.r.uniform(130, 210), 1, i)
    L.leaves(0, 1200, 0, 30, 100, 1.15, .3, .95, down=True); L.leaves(0, 1200, 280, 330, 120, 1.05, .3, 1)
    for i in range(18): L.put('farn', L.r.uniform(0, 1200), 322, L.r.uniform(1.1, 1.5), i)
    for i in range(26): L.put('bluete', L.r.uniform(0, 1200), L.r.uniform(270, 322), L.r.uniform(.8, 1.2), i)
    L.shade(1.05, .6); L.save('dschungel3')
def palm(L, x, y, s):
    for k, (a, f) in enumerate([(200, 0), (-20, 0), (160, 0), (18, 0), (120, 0), (55, 0), (90, 0)]):
        r = np.radians(a); im = 'wedel'; fl = np.cos(r) < 0; rot = (a if not fl else a - 180); cx, cy = np.cos(r) * 52 * s, np.sin(r) * 52 * s; L.put(im, x + cx, y - cy + 37 * s + 14, s, 0, rot + (18 if not fl else -18), fl, lum=.7 + .07 * k)
def wipfel():
    sky('wipfel', ['#5a90b8', '#a8d0d8', '#e0f0e0', '#f8f8e8'], (120, 60, 200, '#ffffe8', 15), clouds=('#ffffff', 150, 130), seed=5)
    L = Layer(720, 11, '#cfe6e0', .72)
    for i in range(12): L.put('stamm', i * 60 + L.r.uniform(-20, 20), 340, L.r.uniform(.7, .95), i)
    L.leaves(0, 720, 0, 60, 90, .8); L.leaves(0, 720, 230, 330, 110, .9); L.shade(1.02, 1.0); L.save('wipfel1')
    L = Layer(960, 12, '#b4d8d0', .40, '#f4fff0')
    for i in range(5): L.put('stamm', i * 192 + L.r.uniform(-30, 30), 345, 1.05, i)
    for i in range(4): L.put('huette', i * 240 + 100, 250 - (i % 2) * 60, L.r.uniform(.95, 1.2), 0, flip=i % 2)
    bridge(L, 0, 960, 176, 150); L.leaves(0, 960, 0, 46, 110, 1); L.leaves(0, 960, 262, 330, 130, 1); L.shade(1.05, .9); L.save('wipfel2')
    L = Layer(1200, 13, '#8ac0a8', .14, '#f8fff0')
    for i in range(4): L.put('stamm', i * 300 + L.r.uniform(-30, 30), 350, 1.35, i, flip=i % 2)
    for i in range(2): L.put('huette', i * 600 + 330, 300, 1.6, 0, flip=i % 2)
    for i in range(14): L.put('ranke', L.r.uniform(0, 1200), L.r.uniform(120, 230), 1, i)
    L.leaves(0, 1200, 0, 26, 90, 1.2); L.leaves(0, 1200, 296, 340, 110, 1.2); [L.put('bluete', L.r.uniform(0, 1200), L.r.uniform(290, 325), 1, i) for i in range(20)]; L.shade(1.05, .7); L.save('wipfel3')
def bridge(L, x0, x1, y, seg):
    d = ImageDraw.Draw(L.im); C1 = tuple((col('#8a6238') * (1 - L.d) + L.hz * L.d).astype(int)) + (255,); C2 = tuple((col('#4a3220') * (1 - L.d) + L.hz * L.d).astype(int)) + (255,)
    for x in range(x0, x1): t = (x % seg) / seg; q = y + 22 * 4 * t * (1 - t); d.point((x, q - 15), C2); d.point((x, q - 14), C2); d.rectangle((x, q, x, q + 3), fill=C1 if x % 7 else C2); (x % 14 == 0) and d.line((x, q - 14, x, q), fill=C2)
def tempel():
    sky('tempel', ['#2a2050', '#8a4a6a', '#f08a50', '#ffd080'], (330, 150, 210, '#ffe0a0', 26), clouds=('#ff9a70', 110, 80), seed=8)
    L = Layer(840, 21, '#e09a70', .62)
    L.leaves(0, 840, 215, 260, 90, .7, tint='#8a6a50'); L.put('tempel', 200, 272, 1, 0); L.put('tempel', 610, 282, .72, 0, flip=True); L.put('kopfstatue', 420, 276, .6); L.leaves(0, 840, 256, 330, 150, .8); L.shade(1.05, .85); L.save('tempel1')
    L = Layer(960, 22, '#b87858', .30, '#ffe8c8')
    for i in range(9): L.put('saeule', i * 107 + L.r.uniform(-14, 14), 296, 1, i % 3 == 1)
    d = Image.new('RGBA', (1, 1)); [L.put('steg', i * 107 + 53, 74, .9, 1) for i in range(9) if i % 3 != 1 and (i + 1) % 3 != 1]; L.put('kopfstatue', 470, 300, 1.05); L.put('tempel', 830, 300, .95); L.leaves(0, 960, 268, 330, 150, .85); [L.put('farn', L.r.uniform(0, 960), 305, 1.1, i) for i in range(12)]; L.shade(1.08, .72); L.save('tempel2')
    L = Layer(1200, 23, '#80563c', .10, '#fff0d0')
    for i, x in enumerate((80, 330, 640, 1000)): L.put('saeule', x, 322, 1.45, i % 2)
    L.put('kopfstatue', 480, 322, 1.35); L.put('fels', 830, 324, 1.3, 1, tint='#b09a78'); L.put('stamm', 1130, 335, 1.1, 1); L.leaves(0, 1200, 296, 335, 130, 1.05, .3, 1); L.leaves(0, 1200, 0, 16, 50, 1.1, .3, .8, down=True); [L.put('ranke', L.r.uniform(0, 1200), L.r.uniform(100, 200), 1, i) for i in range(12)]; L.shade(1.05, .62); L.save('tempel3')
def halle():
    t = np.asarray(small(tex('quader', 31), 256, 128)).astype(float); a = np.tile(t, (3, 2, 1))[:270, :480] * .34 + col('#1a1430') * .5; y, x = np.mgrid[0:270, 0:480]
    for cx in (80, 240, 400): a += (np.clip(1 - np.hypot(x - cx, (y - 110) * 1.1) / 100, 0, 1) ** 2)[..., None] * col('#ff9a40') * .55
    quant(Image.fromarray(np.clip(a, 0, 255).astype('uint8')).convert('RGBA'), 128).save(OUT + 'himmel_halle.webp', lossless=True, method=6)
    L = Layer(720, 41, '#40284a', .45, '#ffd8a8')
    for i in range(6): L.put('saeule', i * 120 + 30, 300, 1.1, 0, d=.45); L.put('kopfstatue', i * 120 + 90, 296, .62, d=.45)
    L.shade(.95, .5); L.save('halle1'); L = Layer(960, 42, '#2a1a34', .22, '#ffd8a8')
    for i in range(5): L.put('saeule', i * 192 + 40, 326, 1.4, 0)
    for i in range(5): L.put('steg', i * 192 + 136, 40, 1.2, 1); L.put('kopfstatue', i * 192 + 136, 312, .9) if i % 2 else L.put('fels', i * 192 + 136, 312, 1, i, tint='#b09a78')
    L.shade(1, .5); L.save('halle2'); L = Layer(1200, 43, '#140c1c', .1, '#ffe0b8')
    for i in range(3): L.put('saeule', i * 400 + 60, 336, 1.7, i == 1)
    [L.put('ranke', L.r.uniform(0, 1200), L.r.uniform(80, 170), 1, i) for i in range(12)]; [L.put('farn', L.r.uniform(0, 1200), 326, 1.1, i) for i in range(12)]; L.shade(.95, .5); L.save('halle3')
def grotte():
    def ex(im):
        a = np.asarray(im).astype(float); f = fbm(960, 540, 4, 3)[:270, :480]; a[..., :3] *= (.6 + f[..., None] * .8); y, x = np.mgrid[0:270, 0:480]
        for cx, cy, r, c in ((120, 170, 130, '#1ac8b0'), (380, 120, 150, '#5a50d8')): a[..., :3] += (np.clip(1 - np.hypot(x - cx, y - cy) / r, 0, 1) ** 2)[..., None] * col(c) * .5
        im.paste(Image.fromarray(np.clip(a, 0, 255).astype('uint8')))
    sky('grotte', ['#081428', '#0e2c44', '#125058', '#0a2838'], extra=ex)
    L = Layer(720, 51, '#1a5a70', .55)
    for i in range(12): L.put('tropfstein', i * 60 + L.r.uniform(-20, 20), 310, L.r.uniform(.7, 1.1), i); L.put('tropfstein', i * 60 + L.r.uniform(-20, 20), L.r.uniform(60, 110), L.r.uniform(.4, .7), i, 180)
    for i in range(6): L.put('kristall', L.r.uniform(0, 720), 280, .9, i, d=.25)
    L.fill(296, '#10384a'); L.shade(.8, 1.05); L.save('grotte1')
    L = Layer(960, 52, '#0e3a50', .28)
    for i in range(12): L.put('tropfstein', i * 80 + L.r.uniform(-30, 30), 326, L.r.uniform(.8, 1.2), i); L.put('tropfstein', i * 80 + L.r.uniform(-30, 30), L.r.uniform(40, 100), L.r.uniform(.5, .9), i, 180)
    for i in range(8): L.put('leuchtpilz', L.r.uniform(0, 960), 300, L.r.uniform(.9, 1.6), i, d=.05); L.put('kristall', L.r.uniform(0, 960), 306, L.r.uniform(.8, 1.3), i, d=.08)
    L.fill(300, '#0a2634'); L.shade(.85, .95); L.save('grotte2')
    L = Layer(1200, 53, '#061824', .12)
    for i in range(9): L.put('fels', i * 133 + L.r.uniform(-30, 30), 330, L.r.uniform(1, 1.5), i, tint='#4a7a90'); L.put('fels', i * 133 + L.r.uniform(-30, 30), 36, L.r.uniform(1, 1.4), i, 180, tint='#3a6278')
    for i in range(6): L.put('leuchtpilz', L.r.uniform(0, 1200), 320, L.r.uniform(1.5, 2.2), i); L.put('kristall', L.r.uniform(0, 1200), 322, L.r.uniform(1.1, 1.6), i)
    L.shade(.8, .8); L.save('grotte3')
def wasser():
    def ex(im):
        a = np.asarray(im).astype(float); y, x = np.mgrid[0:270, 0:480]
        for i in range(9): c = i * 62 - 30; w = np.clip(1 - np.abs(x - c - y * .35) / (9 + i % 3 * 6), 0, 1) * np.clip(1 - y / 240, 0, 1); a[..., :3] += w[..., None] * col('#a8f0ff') * .28
        im.paste(Image.fromarray(np.clip(a, 0, 255).astype('uint8')))
    sky('wasser', ['#5ad0e0', '#2a90c0', '#14508a', '#0a2a5a'], extra=ex)
    L = Layer(720, 61, '#1e6a9a', .62)
    for i in range(10): L.put('fels', i * 72, 300, L.r.uniform(1.2, 2.2), i, tint='#4a7a8a')
    for i in range(12): L.put('tang', L.r.uniform(0, 720), 300, L.r.uniform(.8, 1.2), i)
    L.put('saeule', 220, 286, .9, 1); L.put('saeule', 300, 290, .8, 0); L.put('kopfstatue', 560, 300, .9); L.shade(1, .85); L.save('wasser1')
    L = Layer(960, 62, '#18588a', .34)
    for i in range(9): L.put('fels', i * 107, 324, L.r.uniform(1, 1.6), i, tint='#5a8a90')
    for i in range(16): L.put('tang', L.r.uniform(0, 960), 318, L.r.uniform(.8, 1.3), i); L.put('koralle', L.r.uniform(0, 960), 312, L.r.uniform(.7, 1.2), i, d=.22)
    L.shade(1, .8); L.save('wasser2'); L = Layer(1200, 63, '#0e3a6a', .14)
    for i in range(7): L.put('fels', i * 171, 334, L.r.uniform(1.1, 1.6), i, tint='#5a8488')
    for i in range(12): L.put('tang', L.r.uniform(0, 1200), 330, L.r.uniform(1, 1.5), i); L.put('koralle', L.r.uniform(0, 1200), 326, L.r.uniform(1, 1.5), i)
    L.shade(.95, .75); L.save('wasser3')
def vulkan():
    sky('vulkan', ['#180814', '#4a1420', '#b83a1a', '#ff9a3a'], None, clouds=('#7a2a2a', 60, 90), seed=12)
    L = Layer(840, 71, '#b84020', .42); L.put('vulkan', 230, 300, 1, 0, crop=52); L.put('vulkan', 660, 310, .7, 0, crop=52, flip=True); [L.put('basalt', i * 84 + L.r.uniform(-20, 20), 305, L.r.uniform(.5, .8), i) for i in range(10)]; L.fill(292, '#5a2020'); L.shade(.95, 1); L.save('vulkan1')
    L = Layer(960, 72, '#6a2018', .28, '#ffd0a8'); [L.put('basalt', i * 80 + L.r.uniform(-20, 20), 318, L.r.uniform(.8, 1.35), i, flip=i % 2) for i in range(12)]; [L.put('palmstamm', i * 240 + 60, 330, .8, i, tint='#3a2428') for i in range(4)]; L.shade(.85, 1.05); L.save('vulkan2')
    L = Layer(1200, 73, '#2a0c10', .12, '#ffd8b8'); [L.put('basalt', i * 200 + L.r.uniform(-30, 30), 338, L.r.uniform(1.2, 1.7), i, flip=i % 2) for i in range(6)]; [L.put('fels', i * 171 + 60, 334, 1.2, i, tint='#7a5050') for i in range(7)]; L.shade(.8, .95); L.save('vulkan3')
def fluss():   # offenes Flusstal mit Felswänden und Wasserfällen
    sky('fluss', ['#3a88c8', '#8ad0e8', '#ffe8c0', '#ffd0a0'], (110, 96, 190, '#fff4c8', 20), clouds=('#ffffff', 60, 70), seed=17)
    L = Layer(840, 101, '#b8d8e0', .60)
    for i in range(14): L.put('fels', i * 60 + L.r.uniform(-14, 14), 268, L.r.uniform(1.3, 2.6), i, tint='#7a8a70')
    fall(L, 180, 120, 262, 34); fall(L, 560, 96, 262, 46); L.leaves(0, 840, 236, 262, 90, .5); L.fill(258, '#4aa0c8'); wave(L, 258); L.shade(1.05, 1); L.save('fluss1')
    L = Layer(960, 102, '#90c8c0', .30, '#fff4d8')
    for i in range(6): L.put('fels', i * 160 + L.r.uniform(-30, 30), 288, L.r.uniform(.8, 1.5), i, tint='#8a8a6a'); L.leaves(i * 160 - 50, i * 160 + 50, 250, 284, 16, .6)
    for i in range(5): x = i * 192 + 50; L.put('palmstamm', x, 292, .72, i); palm(L, x + (27 if i % 2 == 0 else -27), 108, .8)
    L.fill(286, '#2a86b0'); wave(L, 286); L.shade(1.08, .92); L.save('fluss2')
    L = Layer(1200, 103, '#4a9a90', .08, '#fff4d8')
    for i, x in enumerate((90, 520, 930)): L.put('palmstamm', x, 330, 1.05, i); palm(L, x + (42 if i % 2 == 0 else -42), 62, 1.15); L.leaves(x - 90, x + 90, 292, 326, 26, .9)
    for i in range(16): L.put('farn', L.r.uniform(0, 1200), 330, L.r.uniform(.7, 1.1), i)
    L.shade(1.05, .7); L.save('fluss3')
def fall(L, x, y0, y1, w):
    a = np.asarray(L.im).copy(); r = np.random.RandomState(x); k = r.rand(w)
    for i in range(w):
        for y in range(y0 + int(k[i] * 5), y1): v = .72 + .28 * np.sin(y * .16 + k[i] * 30) * k[i]; a[y, (x + i) % L.w] = (*np.clip(np.array([205, 236, 255]) * v, 0, 255), 255)
        for y in range(y1 - 10, y1 + 4):
            if r.rand() < .7: a[y, (x + i + r.randint(-8, 8)) % L.w] = (240, 250, 255, 255)
    L.im = Image.fromarray(a)
def wave(L, y0):
    a = np.asarray(L.im).astype(float); r = np.random.RandomState(4)
    for _ in range(900): x, y, n = r.randint(L.w), y0 + int(r.rand() ** 1.6 * (L.h - y0 - 1)), r.randint(4, 22); a[y, [(x + i) % L.w for i in range(n)], :3] += r.choice([34, 20, -22])
    L.im = Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
def urwald():   # dichte Riesenbäume bei Nacht, Mond zwischen den Stämmen
    sky('urwald', ['#0a1638', '#1a3a6a', '#3a6a8a', '#5a8a8a'], (300, 76, 210, '#d8e8ff', 24), clouds=('#6a8ab0', 110, 70), seed=21)
    L = Layer(720, 111, '#3a6a88', .62, '#a8c8ff')
    for i in range(13): L.put('stamm', i * 55 + L.r.uniform(-14, 14), 335, L.r.uniform(.5, .8), i)
    L.leaves(0, 720, 236, 330, 100, .8); L.shade(.95, .9); L.save('urwald1')
    L = Layer(960, 112, '#1e4464', .36, '#a8c0f0')
    for i in range(8): L.put('stamm', i * 120 + L.r.uniform(-24, 24), 340, L.r.uniform(.95, 1.25), i, flip=i % 2)
    for i in range(20): L.put('ranke', L.r.uniform(0, 960), L.r.uniform(100, 260), 1, i)
    L.leaves(0, 960, 270, 330, 110, 1); [L.put('leuchtpilz', L.r.uniform(0, 960), 300, L.r.uniform(.3, .55), i, d=0) for i in range(12)]; L.shade(.95, .75); L.save('urwald2')
    L = Layer(1200, 113, '#0c2438', .16, '#a0b8e8')
    for i, x in enumerate((130, 610, 960)): L.put('stamm', x, 352, 1.9, i, flip=i % 2)
    L.leaves(0, 1200, 296, 335, 110, 1.1, .3, .95); L.leaves(0, 1200, 0, 24, 90, 1.2, .25, .8, down=True); [L.put('leuchtpilz', L.r.uniform(0, 1200), 320, L.r.uniform(.4, .7), i, d=0) for i in range(12)]; L.shade(.9, .65); L.save('urwald3')
def krone():   # über den Wolken
    sky('krone', ['#3a5aa8', '#8aa0d8', '#ffc8b0', '#ffe8c8'], (360, 130, 220, '#fff0d0', 24), clouds=('#fff0f0', 170, 120), seed=33)
    L = Layer(840, 121, '#f0d0d0', .60)
    for i in range(10): L.leaves(i * 84 - 34, i * 84 + 34, 210 + (i % 3) * 18, 262, 26, .7)
    puff(L, 250, 40, 1.0); L.save('krone1'); L = Layer(960, 122, '#e8c8d0', .34, '#fff0e0')
    for i in range(4): L.put('stamm', i * 240 + 60, 350, .8, i, crop=0); L.leaves(i * 240 - 50, i * 240 + 170, 60, 130, 60, .95)
    L.put('huette', 300, 236, .9); L.put('huette', 780, 260, 1.05, 0, flip=True); bridge(L, 0, 960, 196, 240); puff(L, 278, 60, 1.05); L.shade(1.05, 1); L.save('krone2')
    L = Layer(1200, 123, '#c8a8c0', .10, '#fff4e8')
    for i in range(3): L.leaves(i * 400, i * 400 + 190, 268, 330, 60, 1.2); L.put('duenn', i * 400 + 90, 340, 1.1, i); L.leaves(i * 400 + 20, i * 400 + 160, 0, 40, 40, 1.1)
    L.shade(1.05, .75); L.save('krone3')
def puff(L, y, n, lum):
    d = Image.new('RGBA', (L.w, L.h)); a = np.zeros((L.h, L.w, 4)); yy, xx = np.mgrid[0:L.h, 0:L.w]
    for i in range(n):
        x, r = L.r.uniform(0, L.w), L.r.uniform(18, 46); cy = y + L.r.uniform(0, 60); dx = np.abs(xx - x); dx = np.minimum(dx, L.w - dx); q = np.hypot(dx, (yy - cy) * 1.25) / r; m = q < 1; sh = np.clip(1.06 - (yy - cy + r * .6) / r * .28 + (1 - q) * .1, .62, 1.1); c = np.array([255, 244, 246]) * lum; [a[..., k].__setitem__(m, (c[k] * sh)[m]) for k in range(3)]; a[..., 3][m] = 255
    im = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); L.im.paste(im, (0, 0), im)
def mine():   # Stollen mit Holzstützen und Laternen
    def ex(im):
        t = np.asarray(small(tex('hoehle', 77), 256, 128)).astype(float); a = np.tile(t, (3, 2, 1))[:270, :480] * np.array([1.15, .8, .62]) * .30 + col('#140c14') * .6; y, x = np.mgrid[0:270, 0:480]
        for cx in (60, 220, 380): a += (np.clip(1 - np.hypot(x - cx, y - 100) / 90, 0, 1) ** 2)[..., None] * col('#ffb050') * .5
        im.paste(quant(Image.fromarray(np.clip(a, 0, 255).astype('uint8')).convert('RGBA')))
    sky('mine', ['#140c18', '#241820'], extra=ex)
    def timber(L, x, w, h0, d):
        for q in (0, w): L.put('duenn', x + q, 336, 1, 0, lum=.95, tint='#a87848')
        L.put('steg', x + w / 2, h0, w / 118, 0, d=d)
    L = Layer(720, 131, '#3a2420', .5); [timber(L, i * 180 + 30, 90, 84, .5) for i in range(4)]; [L.put('fels', i * 90, 316, 1.3, i, tint='#8a6a50') for i in range(8)]; L.shade(.95, .8); L.save('mine1')
    L = Layer(960, 132, '#24161a', .26); [timber(L, i * 240 + 40, 130, 70, .22) for i in range(4)]; [L.put('kristall', L.r.uniform(0, 960), 304, L.r.uniform(.6, 1.1), i, d=.05) for i in range(8)]; [L.put('fels', i * 120, 326, 1.2, i, tint='#8a6a50') for i in range(8)]; L.shade(.95, .75); L.save('mine2')
    L = Layer(1200, 133, '#120a10', .1); [timber(L, i * 400 + 60, 170, 50, .08) for i in range(3)]; [L.put('fels', L.r.uniform(0, 1200), 332, 1.3, i, tint='#7a5a48') for i in range(8)]; [L.put('kristall', L.r.uniform(0, 1200), 322, L.r.uniform(.8, 1.2), i) for i in range(5)]; L.shade(.9, .7); L.save('mine3')
def schlund():   # im Inneren des Vulkans
    def ex(im):
        o = tex('basalt', 91); a = np.tile(np.asarray(small(o, 256, 128)).astype(float), (3, 2, 1))[:270, :480] * .42; y = np.mgrid[0:270, 0:480][0]; a = a * (.5 + y / 270)[..., None] + (y / 270)[..., None] ** 2 * col('#c83a10') * .7; im.paste(quant(Image.fromarray(np.clip(a, 0, 255).astype('uint8')).convert('RGBA')))
    sky('schlund', ['#1a0808', '#3a1010'], extra=ex)
    for k, w, n, sc, d in ((1, 720, 12, .9, .45), (2, 960, 11, 1.3, .25), (3, 1200, 7, 1.7, .1)):
        L = Layer(w, 140 + k, '#7a2412', d, '#ffd0a8')
        for i in range(n): x = i * w / n + L.r.uniform(-20, 20); L.put('basalt', x, 338, sc * L.r.uniform(.7, 1), i, flip=i % 2); L.put('basalt', x + 30, L.r.uniform(50, 100) * sc, sc * .8, i + 1, 180)
        L.shade(.7, 1.1); L.save('schlund%d' % k)
def packen():   # Figurenstreifen (PNG aus render.cjs) in kleine WebP umwandeln
    import glob
    for f in glob.glob(OUT + '*.png'): Image.open(f).convert('RGBA').save(f[:-3] + 'webp', lossless=True, quality=100, method=6); os.remove(f)
def vorn():   # dunkler Vordergrund
    for n, kinds, tint in (('gruen', ('blatt', 'wedel', 'farn'), None), ('hoehle', ('fels', 'tropfstein'), '#2a4a5a'), ('wasser', ('tang', 'koralle'), None), ('vulkan', ('basalt', 'fels'), '#5a3030')):
        L = Layer(1400, 81, '#04080a', .55)
        for i in range(4):
            x = i * 350 + L.r.uniform(-60, 60)
            for j in range(4): L.put(L.r.choice(kinds), x + L.r.uniform(-50, 50), 356 + L.r.uniform(-12, 8), L.r.uniform(.7, 1.05) if n == 'gruen' else L.r.uniform(.5, .8), j, L.r.uniform(-30, 30) if n == 'gruen' else 0, L.r.random() < .5, tint=tint, lum=.6)
        L.im = L.im.filter(ImageFilter.GaussianBlur(.7)); a = np.asarray(L.im).copy(); a[..., 3] = (a[..., 3] > 110) * 255; L.im = Image.fromarray(a); L.save('vorn_' + n)
def boeden():
    ground('dschungel', 'erde', 3, k_gras('#2a6a1a', '#a0e048', lambda L: [L.put('bluete', L.r.uniform(0, 512), 24, L.r.uniform(.4, .6), i) for i in range(9)])); ground('wipfel', 'rinde', 5, k_moos); ground('tempel', 'quader', 7, k_stein); ground('grotte', 'hoehle', 9, k_fels('#2a5468', '#8ae0e0', g_grotte)); ground('wasser', 'sand', 11, k_sand); ground('vulkan', 'basalt', 13, k_fels('#4a2a30', '#c88a78', g_vulkan))
    for n in ('steg', 'dorn'): im = Image.open(E + n + '.png').convert('RGBA'); quant(im).save(OUT + n + '.webp', lossless=True, method=6)
    q = I['ranke']; spr('ranke').save(OUT + 'ranke.webp', lossless=True, method=6)
def szene(name, himmel, dunst, ebenen, boden=None, sonne=None, wolken=None, ton='#ffffff'):   # Kurzform: ebenen = 3 Listen aus (Baustein, Anzahl, Fuß y, Größe, Tönung, Drehung)
    sky(name, himmel, sonne, clouds=wolken, seed=len(name) * 7); s0 = sum(map(ord, name))
    for k, (w, d) in enumerate(((720, .58), (960, .30), (1200, .10))):
        L = Layer(w, s0 + k, dunst, d, ton)
        for q in ebenen[k]:
            n, z, y, sc, t, rot = (list(q) + [None, 0])[:6] if len(q) < 6 else q
            if n == 'laub': L.leaves(0, w, y - 40, y, z, sc, tint=t); continue
            if n == 'boden': L.fill(y, t); continue
            for i in range(z): L.put(n, (i + .5) * w / z + L.r.uniform(-.25, .25) * w / z, y + L.r.uniform(-5, 5), sc * L.r.uniform(.85, 1.15), i, rot or 0, i % 2, tint=t)
        L.shade(1.05, .78); L.save(name + str(k + 1))
def faerben(neu, alt, c, k=None, st=1.0):   # vorhandene Bodentextur und Kante umfärben
    T = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../retro-suite/gfx/tapir/')
    for art, f in (('boden_', c), ('kante_', k or c)):
        a = np.asarray(Image.open(T + art + alt + '.webp').convert('RGBA')).astype(float); g = a[..., :3].mean(2, keepdims=True) / 118; a[..., :3] = np.clip((a[..., :3] * (1 - st) + g * col(f) * st), 0, 255); Image.fromarray(a.astype('uint8')).save(OUT + art + neu + '.webp', lossless=True, method=6)
def schneider():
    szene('knusper', ['#5a3a7a', '#c87a8a', '#ffd0a0'], '#d8a0a0', [[('tanne', 14, 290, .8), ('boden', 0, 280, 1, '#5a6a4a')], [('haus', 3, 296, .9), ('tanne', 6, 306, 1.2), ('zucker', 8, 300, .9), ('boden', 0, 296, 1, '#4a5a34')], [('tanne', 5, 336, 1.7), ('zucker', 6, 326, 1.4), ('busch', 9, 332, .8)]], sonne=(360, 120, 180, '#ffe8c0', 20), wolken=('#ffb0a0', 90, 70))
    szene('raeuber', ['#0c1430', '#20385a', '#4a6a70'], '#30506a', [[('stamm', 14, 336, .6)], [('stamm', 6, 340, 1), ('tanne', 7, 316, 1.1), ('haus', 1, 304, .9), ('laub', 60, 330, .9)], [('stamm', 4, 350, 1.6), ('fels', 5, 332, .9), ('farn', 12, 330, 1.1)]], sonne=(110, 70, 150, '#e0e8ff', 18), ton='#c8d4ff')
    szene('holle', ['#7ab0e0', '#c8e0f8', '#fff0f0'], '#d8e8f8', [[('fels', 9, 290, 2, '#a8c0e0'), ('tanne', 12, 290, .7, '#b8d0e0')], [('haus', 2, 300, .8, '#c0c8e0'), ('tanne', 9, 310, 1.2, '#c8dcf0'), ('boden', 0, 300, 1, '#d8e4f4')], [('tanne', 5, 336, 1.8, '#c0d8f0'), ('fels', 5, 334, .9, '#b8cce4')]], wolken=('#ffffff', 90, 110))
    szene('dornen', ['#3a2a5a', '#a05a7a', '#f0a090'], '#a07090', [[('burg', 5, 300, .7), ('laub', 60, 290, .6, '#6a5a6a')], [('burg', 4, 330, 1), ('fels', 6, 312, 1), ('laub', 70, 320, .8, '#5a6a4a')], [('burg', 2, 350, 1.5), ('duenn', 9, 336, 1, '#5a4a3a', 0), ('ranke', 14, 200, 1), ('busch', 8, 334, .9), ('bluete', 22, 322, 1)]], sonne=(350, 150, 200, '#ffd0a0', 22))
    szene('riesen', ['#2a6ab0', '#90c8f0', '#f0f4e8'], '#b8d0e4', [[('fels', 9, 270, 2.6, '#8a98a8'), ('burg', 1, 200, .5)], [('fels', 7, 310, 1.9, '#9a9080'), ('tanne', 6, 300, .8)], [('fels', 6, 336, 1.7, '#8a7a64'), ('busch', 6, 332, .8), ('tanne', 3, 336, 1.4)]], wolken=('#ffffff', 80, 90))
    faerben('knusper', 'grotte', '#a8662e', '#f4e4e0'); faerben('raeuber', 'dschungel', '#7a6048', '#5a8a4a', .5); faerben('holle', 'vulkan', '#90b4dc', '#f4faff'); faerben('dornen', 'tempel', '#8a7a90', '#a898a8', .7); faerben('riesen', 'vulkan', '#9a8468', '#8ab05a')
def figur_faerben(neu, alt, c, st=.75, quelle='tapir'):   # Figurenstreifen umfärben (gleiche Bewegung, andere Art)
    T = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../retro-suite/gfx/'); a = np.asarray(Image.open(T + quelle + '/' + alt + '.webp').convert('RGBA')).astype(float); g = a[..., :3].mean(2, keepdims=True) / 105; a[..., :3] = np.clip(a[..., :3] * (1 - st) + g * col(c) * st, 0, 255); Image.fromarray(a.astype('uint8')).save(OUT + neu + '.webp', lossless=True, method=6); J = json.load(open(OUT + 'index.json')); J[neu] = json.load(open(T + quelle + '/index.json'))[alt]; json.dump(J, open(OUT + 'index.json', 'w'))
def lampe():
    szene('basar', ['#3a78c0', '#a8d8e8', '#fff0c8'], '#e8d4b0', [[('palast', 6, 290, .7)], [('palast', 2, 300, .9), ('zelt', 5, 300, .9), ('palmstamm', 4, 300, .6)], [('zelt', 5, 334, 1.5), ('busch', 5, 332, .5)]], sonne=(120, 60, 170, '#fff8d0', 18))
    szene('oase', ['#e87a4a', '#ffb870', '#ffe8b0'], '#f0b890', [[('fels', 6, 262, 2.2, '#d8a878'), ('palast', 2, 260, .4)], [('laub', 60, 300, .8), ('zelt', 2, 296, .7), ('fels', 5, 300, .8, '#c89868')], [('laub', 40, 330, 1), ('farn', 12, 332, 1.1), ('fels', 4, 336, 1.2, '#b88858')]], sonne=(350, 130, 220, '#fff0b8', 30))
    szene('schatz', ['#1a1024', '#3a2038', '#5a3420'], '#5a3428', [[('saeule', 7, 300, .9, '#8a6a5a'), ('schatz', 5, 290, .8)], [('saeule', 5, 326, 1.2, '#a88060'), ('schatz', 5, 312, 1.2)], [('saeule', 3, 340, 1.7, '#8a6a50'), ('schatz', 4, 332, 1.5)]])
    szene('palast', ['#0a1040', '#2a3a80', '#6a6ab0'], '#4a5a98', [[('palast', 5, 290, .8)], [('palast', 3, 312, 1.2), ('laub', 40, 320, .7)], [('saeule', 6, 336, 1.4, '#a8b0d8'), ('busch', 6, 332, .8), ('bluete', 18, 318, 1)]], sonne=(330, 70, 180, '#f0f0ff', 22), ton='#d0d8ff')
    szene('sturm', ['#6a3a28', '#b86a38', '#e8a860'], '#d89858', [[('tempel', 2, 280, .8, '#c89868'), ('fels', 7, 274, 2, '#c88858')], [('saeule', 5, 316, 1, '#d8a870'), ('kopfstatue', 2, 312, .9, '#c89860')], [('fels', 7, 336, 1.5, '#a87848'), ('saeule', 2, 340, 1.5, '#b88a58')]], wolken=('#f0b070', 110, 120))
    faerben('basar', 'tempel', '#d8b07a', '#f0d8a8', .8); faerben('oase', 'dschungel', '#c89a5a', '#a8b848', .7); faerben('schatz', 'vulkan', '#8a5a48', '#f0b840'); faerben('palast', 'tempel', '#6a88c0', '#d8e0f8', .85); faerben('sturm', 'wasser', '#c88a4a', '#f0c880', .85)
    figur_faerben('boss1', 'boss4', '#c87838', .6); figur_faerben('skorpion', 'krabbe', '#a87828', .7); figur_faerben('sandschlange', 'schlange', '#d8a858', .7)
def flocke():
    szene('wiese', ['#7ac0f0', '#c0e8ff', '#ffe8f0'], '#d0e8f0', [[('wolke', 7, 200, .8), ('sternbaum', 9, 290, .6), ('laub', 50, 288, .7, '#a0d8a0')], [('sternbaum', 6, 306, 1), ('busch', 8, 306, .8, '#a8e0a0')], [('sternbaum', 3, 336, 1.6), ('bluete', 40, 320, 1.3), ('busch', 7, 332, .7)]], sonne=(120, 60, 160, '#fffbe0', 20))
    szene('zucker', ['#ff9ac0', '#ffc8d8', '#fff0e0'], '#ffd0dc', [[('muffin', 9, 290, .8), ('wolke', 5, 170, .7, '#ffd0e0')], [('muffin', 5, 306, 1.3), ('zucker', 9, 300, 1)], [('zucker', 6, 334, 1.7), ('muffin', 3, 336, 1.7)]])
    szene('seifen', ['#60d0d8', '#a0e8e0', '#e0fff0'], '#b8f0f0', [[('wolke', 9, 270, 1.1, '#c0f0f8')], [('wolke', 6, 306, 1.3, '#e0ffff'), ('koralle', 9, 300, .9)], [('koralle', 9, 330, 1.4), ('wolke', 4, 336, 1.2)]], wolken=('#ffffff', 80, 90))
    szene('schlummer', ['#141048', '#3a2a80', '#8a5aa8'], '#5a4a98', [[('sternbaum', 11, 294, .8)], [('sternbaum', 7, 316, 1.2), ('leuchtpilz', 9, 306, .8)], [('sternbaum', 4, 344, 1.9), ('leuchtpilz', 7, 328, 1.3), ('farn', 9, 330, 1, '#8a8ae0')]], sonne=(350, 70, 190, '#fff0c0', 24), ton='#d8ccff')
    szene('sterne', ['#080828', '#1a1858', '#4a3a98'], '#3a3a88', [[('kristall', 9, 290, .8), ('wolke', 6, 300, 1, '#8a8ad8')], [('wolke', 6, 316, 1.3, '#b0a8f0'), ('kristall', 7, 300, 1.2)], [('wolke', 5, 340, 1.6, '#d8d0ff'), ('kristall', 5, 326, 1.5)]], wolken=('#6a4ab0', 120, 120))
    faerben('wiese', 'dschungel', '#d8a8a0', '#90d870', .7); faerben('zucker', 'vulkan', '#b86a4a', '#ffc8dc'); faerben('seifen', 'grotte', '#58b8c8', '#f0ffff'); faerben('schlummer', 'dschungel', '#6a5aa0', '#7a8ae0', .85); faerben('sterne', 'vulkan', '#4a4aa8', '#ffe8a0')
    figur_faerben('traumigel', 'igel', '#e88ac0', .7); figur_faerben('mondmotte', 'flederhund', '#a8a0f0', .7)
def theater():
    szene('buehne', ['#1a0a18', '#5a1a28', '#a84a30'], '#7a3030', [[('kulisse', 8, 290, .9)], [('kulisse', 5, 306, 1.2), ('vorhang', 4, 330, .95)], [('vorhang', 5, 334, 1.1), ('spot', 5, 332, .9)]], sonne=(240, 130, 220, '#ffd890', 0))
    szene('lager', ['#141018', '#2a2430', '#4a3a3a'], '#4a3c40', [[('saeule', 5, 300, .8, '#6a5a58'), ('kulisse', 7, 296, .8, '#a89a90')], [('kulisse', 4, 312, 1.1), ('fels', 5, 312, .8, '#8a6a4a'), ('kopfstatue', 2, 312, .9)], [('kulisse', 3, 334, 1.5), ('spot', 4, 332, 1.2), ('zucker', 3, 332, 1.3)]])
    szene('meer', ['#1a5a9a', '#5aa8d8', '#f0d8a8'], '#80b0d0', [[('kulisse', 6, 280, .8, '#80b0e0'), ('wolke', 5, 150, .8)], [('koralle', 9, 306, 1), ('vorhang', 3, 330, .95, '#5a80d0')], [('koralle', 7, 330, 1.5), ('vorhang', 3, 334, 1.1, '#4a70c0'), ('spot', 3, 332, .9)]])
    szene('schatten', ['#08080e', '#1a1a2c', '#3a3a58'], '#2a2a44', [[('burg', 6, 300, .7, '#585878')], [('burg', 4, 330, 1, '#484868'), ('duenn', 9, 336, 1, '#3a3a50')], [('duenn', 7, 340, 1.4, '#2a2a3a'), ('ranke', 12, 200, 1, '#3a3a50'), ('spot', 4, 332, 1)]], sonne=(330, 90, 240, '#d8d8ff', 34))
    szene('gala', ['#2a0a30', '#7a2a5a', '#ffb860'], '#a04a60', [[('palast', 5, 290, .8, '#c88a90'), ('vorhang', 5, 330, .8)], [('vorhang', 6, 330, 1, None), ('muffin', 4, 304, .9)], [('vorhang', 4, 334, 1.15), ('spot', 6, 330, 1)]], sonne=(240, 110, 260, '#ffe8a0', 0))
    faerben('buehne', 'wipfel', '#a8683a', '#e8b050', .85); faerben('lager', 'tempel', '#6a5a5a', '#a89080', .8); faerben('meer', 'wipfel', '#5a88b8', '#a8e0f0', .85); faerben('schatten', 'vulkan', '#3a3a50', '#9090b0'); faerben('gala', 'tempel', '#a83a48', '#ffd070', .85)
    figur_faerben('papierkrabbe', 'krabbe', '#e8b890', .8); figur_faerben('motte', 'flederhund', '#d8c8a0', .8); figur_faerben('nadelkissen', 'igel', '#e84a5a', .7); figur_faerben('aufziehfrosch', 'frosch', '#d8a040', .7)
def kalle():
    szene('daecher', ['#3a2a5a', '#c8607a', '#ffb878'], '#c08080', [[('schlot', 11, 330, .6), ('palast', 4, 300, .6, '#a87a80')], [('schlot', 6, 340, .9), ('zahnrad', 5, 300, .7), ('burg', 2, 330, .8, '#a88078')], [('schlot', 3, 350, 1.3), ('dampfkessel', 5, 332, .9)]], sonne=(340, 140, 210, '#ffe0a0', 24), wolken=('#e08a8a', 90, 90))
    szene('glas', ['#4aa8a0', '#a8e0c0', '#f0ffd0'], '#b8e0c8', [[('laub', 90, 290, .7), ('schlot', 6, 330, .6, '#80a890')], [('palmstamm', 6, 320, .9), ('laub', 80, 300, .9), ('dampfkessel', 3, 306, .9)], [('zahnrad', 4, 330, .9), ('laub', 60, 330, 1.1), ('farn', 14, 330, 1.2), ('ranke', 14, 190, 1)]], sonne=(120, 60, 180, '#ffffe0', 18))
    szene('frost', ['#1a3a6a', '#5a90c0', '#d8f0ff'], '#a0c8e0', [[('schlot', 8, 330, .6, '#a0b8d8'), ('tanne', 9, 296, .6, '#c0d8f0')], [('dampfkessel', 5, 306, 1, '#90a8c8'), ('zahnrad', 5, 300, .8, '#a0b8d8')], [('schlot', 3, 350, 1.3, '#90a8c8'), ('kristall', 7, 326, .9), ('tanne', 3, 336, 1.3, '#d0e8ff')]], wolken=('#e0f0ff', 80, 80))
    szene('glut', ['#1a0a10', '#5a1a18', '#d85a20'], '#7a3020', [[('schlot', 9, 330, .7, '#6a4040'), ('dampfkessel', 5, 290, .7)], [('dampfkessel', 5, 312, 1.2), ('zahnrad', 6, 296, .9, '#8a5a40'), ('basalt', 5, 316, .8)], [('schlot', 3, 350, 1.4, '#5a3a38'), ('zahnrad', 4, 334, 1.2, '#6a4a40'), ('basalt', 4, 336, 1.1)]])
    szene('krone', ['#141a3a', '#4a4a8a', '#e8a8a0'], '#7a70a0', [[('wolke', 8, 290, 1, '#c8a8c8'), ('schlot', 7, 340, .7, '#8a80a8')], [('zahnrad', 7, 310, 1.3), ('schlot', 4, 340, 1)], [('dampfkessel', 5, 334, 1.3), ('zahnrad', 4, 336, 1.4), ('wolke', 4, 340, 1.2, '#e8c8d0')]], sonne=(120, 90, 200, '#fff0d8', 24))
    faerben('daecher', 'tempel', '#a85a48', '#d8906a', .85); faerben('glas', 'dschungel', '#8a7a50', '#70c060', .5); faerben('frost', 'vulkan', '#6a90b8', '#e8f8ff'); faerben('glut', 'vulkan', '#6a4848', '#c87850', .5); faerben('krone', 'tempel', '#8a7098', '#e8c070', .85)
    figur_faerben('blechkaefer', 'kaefer', '#a8b0c0', .8); figur_faerben('rostkrabbe', 'krabbe', '#b86a3a', .7); figur_faerben('messingmotte', 'flederhund', '#d8a850', .75); figur_faerben('dornkugel', 'igel', '#9098a8', .8); figur_faerben('federfrosch', 'frosch', '#58b8a8', .7)
def gassen():
    A = [(['#4a3a7a', '#c86a7a', '#ffc88a'], None, '#b08a78', ('obststand',)), (['#1a3a5a', '#4a8aa8', '#c8e8d8'], '#8aa8b8', '#7a8a90', ('steg',)), (['#2a2030', '#5a3a3a', '#a8683a'], '#a07a60', '#7a6a60', ('dampfkessel',)), (['#0c1a24', '#1f3a3a', '#4a6a4a'], '#5a8070', '#50685a', ('fels',)), (['#1a0c3a', '#6a2a7a', '#ff8ab8'], '#d878b0', '#8a6a98', ('zelt', 'zucker')), (['#141a3a', '#3a4a7a', '#8a9ac8'], '#6a78a8', '#5a6488', ('spot',)), (['#2a1810', '#6a3a20', '#d8963a'], '#b8783a', '#8a6a48', ('dampfkessel', 'obststand')), (['#1a1030', '#4a2a5a', '#d8a85a'], '#c8a060', '#a88a68', ('saeule', 'busch'))]
    for i, (h, t, bd, extra) in enumerate(A):
        sky('gasse%d' % i, h, (350, 90, 170, h[2], 0), clouds=(h[2], 70, 70), seed=40 + i); L = Layer(720, 300 + i, h[1], .55); [L.put('stadthaus', k * 80 + 30, 190 + L.r.uniform(0, 20), .62, L.r.randrange(4), tint=t) for k in range(9)]; L.shade(1, .9); L.save('gasse%d1' % i)
        L = Layer(960, 320 + i, h[1], .04); [L.put('stadthaus', k * 160 + 80, 176, .98, (k * 3 + i) % 4, tint=t if (k + i) % 2 else None) for k in range(6)]; [L.put(extra[k % len(extra)], k * 240 + 200, 184, .62, k) for k in range(4)]; [L.put('laterne', k * 320 + 6, 188, .95) for k in range(3)]
        T = np.asarray(small(tex('quader', 60 + i), 480, 200)).astype(float); a = np.asarray(L.im.crop((0, 0, 960, 270))).copy()
        for y in range(172, 270): v = int(((y - 172) / 98) ** .8 * 199); c = np.tile(T[v], (2, 1)); g = c.mean(1, keepdims=True) / 110; a[y, :, :3] = np.where((a[y, :, 3:] > 0) & (y < 186), a[y, :, :3], np.clip(g * col(bd) * (.72 + (y - 172) / 98 * .5), 0, 255)); a[y, :, 3] = 255
        a[172:174] = np.where(a[172:174] > 0, a[172:174] * .6, 0).astype('uint8'); a[172:174, :, 3] = 255; quant(Image.fromarray(a)).save(OUT + 'gasse%d2.webp' % i, lossless=True, method=6)
if __name__ == '__main__':
    for f in (sys.argv[1:] or ['dschungel', 'wipfel', 'tempel', 'halle', 'grotte', 'wasser', 'vulkan', 'fluss', 'urwald', 'krone', 'mine', 'schlund', 'vorn', 'boeden', 'packen']): globals()[f](); print(f)
