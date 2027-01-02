"""Marktrausch: nahtlose PBR-Materialien (Farbe, Normalen, AO/Rauheit/Metall) rein rechnerisch – eigene Arbeit, keine Fremdquellen.
Aufruf: python tools/marktrausch/texturen.py [name …]   (braucht numpy, scipy, pillow)"""
import sys, pathlib, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from scipy import ndimage as nd
N = 1024; OUT = pathlib.Path(__file__).resolve().parents[2] / 'anmacha-markthalle/assets/tex'
yy, xx = np.mgrid[0:N, 0:N] / N

def noise(rng, beta=2.0, lo=1, hi=512, sx=1.0, sy=1.0):
    """nahtloses 1/f-Rauschen (über FFT), sx/sy strecken die Struktur (Holz, gebürstetes Metall)"""
    f = np.fft.fft2(rng.standard_normal((N, N))); k = np.hypot(np.fft.fftfreq(N, 1 / N)[None] * sx, np.fft.fftfreq(N, 1 / N)[:, None] * sy)
    a = np.where((k >= lo) & (k <= hi), np.maximum(k, 1) ** (-beta / 2), 0); r = np.fft.ifft2(f * a).real
    return (r - r.mean()) / (r.std() + 1e-9)
blur = lambda a, s: nd.gaussian_filter(a, s, mode='wrap')
sat = lambda a: np.clip(a, 0, 1)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(sat((x - a) / (b - a)))
col = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
mix = lambda a, b, t: a * (1 - t[..., None]) + b * t[..., None]
def grid(nx, ny, gap, off=0.0):
    """Fugenmaske: liefert (Zell-ID, Abstand zur Fuge 0…1)"""
    row = np.floor(yy * ny); u = xx * nx + off * (row % 2); cx = np.floor(u) % nx; fx = u % 1; fy = (yy * ny) % 1
    d = np.minimum(np.minimum(fx, 1 - fx) / nx, np.minimum(fy, 1 - fy) / ny) * N
    return (row * nx + cx).astype(int), smooth(gap * .5, gap * .5 + 2.5, d), d
def save(name, c, h, rough, metal=0.0, ao=None, strength=2.0, size=N):
    h = np.broadcast_to(h, (N, N)); gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * strength; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * strength
    n = np.dstack([-gx, gy, np.ones((N, N))]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    if ao is None: ao = sat(1 - np.maximum(0, blur(h, 12) - h) * .25)
    orm = np.dstack([np.broadcast_to(sat(np.asarray(v, float)), (N, N)) for v in (ao, rough, metal)])
    for k, a, q in (('c', c, 84), ('n', n * .5 + .5, 86), ('r', orm, 80)):
        im = Image.fromarray((sat(a) * 255 + .5).astype('uint8')); im = im.resize((size, size), Image.LANCZOS) if size != N else im; im.save(OUT / f'{name}_{k}.webp', quality=q, method=5)

def fliese(r):      # Feinsteinzeug, poliert, mit Terrazzo-Körnung
    i, m, d = grid(4, 4, 5); tone = r.uniform(-.018, .018, 16)[i]; n1, n2 = noise(r, 2.4, 2, 60), noise(r, 1.0, 60, 400)
    chips = np.zeros((N, N)); pts = r.integers(0, N, (2600, 2)); chips[pts[:, 0], pts[:, 1]] = r.uniform(.3, 1, 2600) * r.choice([-1, 1], 2600); chips = nd.grey_dilation(chips, 4, mode='wrap') + nd.grey_erosion(chips, 4, mode='wrap')
    base = .80 + tone + n1 * .010 + n2 * .006 + chips * .07; c = np.dstack([base * 1.0, base * .992, base * .97]); c = mix(np.ones((N, N, 3)) * col('#8b8a86') * (1 + n2[..., None] * .04), c, m)
    save('fliese', c, m * 3 + n1 * .02, .22 + (1 - m) * .6 + sat(n1 * .05 + .03), 0, .75 + .25 * smooth(0, 9, d))
def marmor(r):
    i, m, d = grid(2, 2, 3); n = noise(r, 3.0, 1, 200); w = noise(r, 3.4, 1, 24); v = np.abs(np.sin((xx * 1 + yy * 1) * np.pi * 2 + w * 1.5 + n * .5)); vein = (1 - v) ** 14; v2 = (1 - np.abs(np.sin((xx * 1 - yy * 2) * np.pi * 2 + w * 1.2 + n * .9))) ** 22
    c = mix(np.ones((N, N, 3)) * col('#eeebe6') * (1 + n[..., None] * .018), np.ones((N, N, 3)) * col('#8d8f96'), sat(vein * .6 + v2 * .35)); c = mix(c, np.ones((N, N, 3)) * col('#c9a25e'), sat(v2 * .25 * (n > .3))); c = mix(np.ones((N, N, 3)) * col('#a8a49c'), c, m)
    save('marmor', c, m * 2, .10 + (1 - m) * .5 + sat(vein * .06), 0, .8 + .2 * smooth(0, 6, d))
def parkett(r):     # Eiche, Schiffsboden
    ny, nx = 8, 2; i, m, d = grid(nx, ny, 2.2, .5); k = r.uniform(-1, 1, (ny * nx, 3)); g = noise(r, 1.7, 2, 500, 1, .07); fine = noise(r, .8, 40, 512, 1, .05); sh = (k[:, 1][i] * 300).astype(int)
    gr = g[(yy * N).astype(int), ((xx * N).astype(int) + sh) % N]; ring = np.sin((yy * 60 + gr * 1.1 + k[:, 2][i] * 5)) * .5 + .5
    t = sat(.45 + k[:, 0][i] * .22 + gr * .12 + ring * .10 + fine * .05); c = mix(np.ones((N, N, 3)) * col('#6f4826'), np.ones((N, N, 3)) * col('#c99a63'), t); c *= (.35 + .65 * m)[..., None]
    save('parkett', c, m * 2.2 + fine * .12 + ring * .1, .38 + fine * .04 + (1 - m) * .4, 0, .7 + .3 * m)
def holz(r):        # Kisten- und Regalholz
    i, m, d = grid(1, 6, 6); k = r.uniform(-1, 1, (6, 2)); g = noise(r, 1.8, 2, 400, 1, .06); f = noise(r, .7, 60, 512, 1, .04); t = sat(.5 + k[:, 0][i] * .15 + g * .13 + f * .05); c = mix(np.ones((N, N, 3)) * col('#8a6238'), np.ones((N, N, 3)) * col('#d9b27c'), t) * (.3 + .7 * m)[..., None]
    save('holz', c, m * 3 + f * .2, .72, 0, .6 + .4 * m, size=512)
def putz(r):
    n1, n2 = noise(r, 1.9, 6, 300), noise(r, 2.4, 1, 20); b = .93 + n1 * .012 + n2 * .010; save('putz', np.dstack([b, b, b]), blur(n1, 1) * .35, .86, 0, size=512)
def decke(r):       # Akustikplatten 2×2 im Raster
    i, m, d = grid(2, 2, 10); h = np.ones((N, N)); p = r.integers(0, N, (9000, 2)); dots = np.zeros((N, N)); dots[p[:, 0], p[:, 1]] = 1; dots = nd.grey_dilation(dots, 3, mode='wrap') * (d > 22); n = noise(r, 1.5, 10, 400); b = .93 + n * .008 - dots * .22; c = mix(np.ones((N, N, 3)) * .97, np.dstack([b, b, b * .985]), (d > 12).astype(float))
    save('decke', c, smooth(8, 14, d) * -2 - dots * 1.2, .9, 0, 1 - .35 * np.exp(-((d - 13) / 5) ** 2), size=512)
def beton(r):
    i, m, d = grid(2, 2, 4); n1, n2, n3 = noise(r, 2.5, 1, 60), noise(r, 1.2, 30, 500), noise(r, 2.2, 3, 200); cr = np.exp(-np.abs(n1 - .2) * 60) * (n3 > .5); b = .60 + n1 * .035 + n2 * .018 - cr * .16; c = np.dstack([b, b * .99, b * .965]) * (.55 + .45 * m)[..., None]
    save('beton', c, m * 2.5 + n2 * .12 - cr * 1.5, .62 + n1 * .07, 0, .7 + .3 * m)
def asphalt(r):
    n1, n2, n3 = noise(r, 2.5, 1, 40), noise(r, .3, 90, 512), noise(r, .5, 50, 260); cr = np.exp(-np.abs(n1) * 45) * (noise(r, 2.6, 1, 10) > .7); st = smooth(1.0, 2.2, n3); b = .235 + n1 * .018 + n2 * .03 + st * .15 - cr * .12; save('asphalt', np.dstack([b, b * 1.005, b * 1.03]), n2 * .5 + st * 1.1 - cr * 3, .88 - st * .15 + n1 * .04, 0)
def pflaster(r):
    i, m, d = grid(4, 8, 7, .5); t = r.uniform(-.05, .05, 32)[i]; n1, n2 = noise(r, 2.2, 2, 80), noise(r, .8, 60, 500); b = .60 + t + n1 * .02 + n2 * .025; c = mix(np.ones((N, N, 3)) * col('#4a463f'), np.dstack([b * 1.01, b, b * .96]), m); save('pflaster', c, smooth(0, 12, d) * 3.5 + n2 * .25, .84, 0, .55 + .45 * smooth(0, 10, d))
def ziegel(r):
    i, m, d = grid(4, 12, 10, .5); k = r.uniform(-1, 1, (48, 2)); n1, n2 = noise(r, 2.0, 3, 120), noise(r, .8, 50, 500); c = mix(np.ones((N, N, 3)) * col('#8e3f2b'), np.ones((N, N, 3)) * col('#c4714d'), sat(.5 + k[:, 0][i] * .38 + n1 * .1)) * (1 + n2[..., None] * .07); c = mix(np.ones((N, N, 3)) * col('#b5aca0') * (1 + n2[..., None] * .06), c, m); save('ziegel', c, smooth(0, 9, d) * 4 + n2 * .35, .9, 0, .6 + .4 * m)
def trapez(r):      # Trapezblech der Lagerhalle
    u = (xx * 8) % 1; h = smooth(.08, .2, u) * (1 - smooth(.58, .7, u)); n1, n2 = noise(r, 2.5, 1, 40), noise(r, 1.2, 20, 500, 1, .05); b = .70 + n2 * .012 + n1 * .012 - (1 - h) * .05; save('trapez', np.dstack([b * .96, b * .99, b * 1.03]), h * 9, .42 + n1 * .04, .55, .72 + .28 * blur(h, 8))
def metall(r):      # gebürsteter Edelstahl
    n = noise(r, .9, 4, 512, .012, 1); b = .74 + n * .03; save('metall', np.dstack([b, b * 1.005, b * 1.015]), n * .10, .32 + n * .05, .9, 1, size=512)
def lochblech(r):   # Regal-Rückwand, pulverbeschichtet
    u, v = (xx * 16) % 1 - .5, (yy * 16) % 1 - .5; d = np.hypot(u, v); hole = 1 - smooth(.14, .19, d); n = noise(r, .9, 60, 512); b = .86 + n * .006 - hole * .66; save('lochblech', np.dstack([b, b, b * 1.01]), -hole * 4 + n * .03, .5 + hole * .3, .1, 1 - hole * .5 - .15 * np.exp(-((d - .2) / .05) ** 2), size=512)
def pappe(r):       # Karton mit Wellen, Fasern, leichtem Abrieb
    f, n1, w = noise(r, 1.1, 8, 512, .25, 1), noise(r, 2.3, 1, 60), np.sin(xx * 2 * np.pi * 90); b = 1 + f * .035 + n1 * .03 + w * .010; c = np.ones((N, N, 3)) * col('#b98f63') * b[..., None]; save('pappe', c, w * .12 + f * .15, .88 + n1 * .03, 0, size=512)
def gras(r):
    n1, n2, n3 = noise(r, 2.3, 1, 60), noise(r, .6, 60, 512), noise(r, .8, 30, 512, .5, 1); t = sat(.5 + n1 * .07 + n2 * .18 + n3 * .1); c = mix(np.ones((N, N, 3)) * col('#26391a'), np.ones((N, N, 3)) * col('#6d8f3c'), t); c = mix(c, np.ones((N, N, 3)) * col('#8b8450'), smooth(1.4, 3.0, n1) * .22); save('gras', c, n2 * 1.2 + n3 * .8, .95, 0, .6 + .4 * t)
def fassade(r):     # heller Kratzputz für Stadthäuser
    n1, n2 = noise(r, 1.0, 40, 400), noise(r, 2.5, 1, 20); st = noise(r, 1.5, 1, 60, 1, .05); b = .88 + n1 * .03 + n2 * .02 - sat(st * .03); save('fassade', np.dstack([b, b * .99, b * .97]), n1 * .8, .92, 0, size=512)
ALL = {k: v for k, v in globals().items() if k in 'fliese marmor parkett holz putz decke beton asphalt pflaster ziegel trapez metall lochblech pappe gras fassade'.split()}
def run(k): ALL[k](np.random.default_rng(sum(map(ord, k)) * 7)); return k
if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor(4) as ex:
        for k in ex.map(run, sys.argv[1:] or ALL): print('ok', k)
