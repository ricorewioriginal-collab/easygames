#!/usr/bin/env python3
"""Kart Rush: Soundeffekte. Eigene Klangsynthese, gemischt mit CC0-Aufnahmen, die schon in easygames liegen. python3 toene.py ZIEL"""
import sys, os, subprocess, numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt
SR = 44100; R = np.random.default_rng(3); ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); Z = sys.argv[1]; os.makedirs(Z, exist_ok=True)
t_ = lambda s: np.arange(int(s * SR)) / SR; rau = lambda s: R.standard_normal(int(s * SR))
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def ton(f, s): f = np.broadcast_to(f, (int(s * SR),)); return np.cumsum(f) / SR
sin = lambda f, s: np.sin(2 * np.pi * ton(f, s)); saw = lambda f, s: sum(np.sin(2 * np.pi * k * ton(f, s)) / k for k in range(1, 12)) * .6
def env(s, a, d, p=1.0): t = t_(s); return np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / d * 3) ** p
def lade(p, von=0, l=None): x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(von), '-i', os.path.join(ROOT, p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, '<f4').astype(float); return x[:int(l * SR)] if l else x
def norm(x, v=.9): return x / (np.abs(x).max() + 1e-9) * v
def mix(*T):
    n = max(int(a * SR) + len(x) for a, x, *_ in T); o = np.zeros(n)
    for a, x, *g in T: i = int(a * SR); o[i:i + len(x)] += x * (g[0] if g else 1)
    return o
def hall(x, s=.5, v=.25): n = int(s * SR); ir = R.standard_normal(n) * np.exp(-np.arange(n) / SR * 5 / s); ir /= np.sqrt((ir ** 2).sum()); return mix((0, x), (.012, np.convolve(x, ir)[:len(x) + n], v))
def aus(n, x, v=.9, schleife=0, br='96k'):
    x = norm(x, v)
    if schleife: k = int(.15 * SR); x = np.concatenate([x[-k:], x, x[:2 * k]])
    else: f = min(len(x), 400); x[-f:] *= np.linspace(1, 0, f)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', br, os.path.join(Z, n + '.mp3')], input=x.astype('<f4').tobytes(), check=True)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def glocke(m, s=.5, h=1.): f = hz(m); return (sin(f, s) + .5 * h * sin(f * 2.01, s) * env(s, .002, s * .5) + .3 * h * sin(f * 3.98, s) * env(s, .002, s * .25)) * env(s, .003, s * .9)
# --- Motor: Zündimpulse durch Auspuff-Resonanzen, genau 2 s Schleife
def motor(hzz, rauh, hell):
    s = 2.0; n = int(s * SR); k = int(hzz * s); x = np.zeros(n); am = np.tile([1, .82, .93, .76], k)[:k] * (1 + R.normal(0, rauh, k))
    for i in range(k): j = int((i + R.normal(0, .012)) * n / k) % n; x[j] += am[i]
    p = t_(.03); ker = np.exp(-p * 190) * np.sin(2 * np.pi * 118 * p) + .5 * np.exp(-p * 320) * np.sin(2 * np.pi * 290 * p) + .35 * hell * np.exp(-p * 520) * np.sin(2 * np.pi * 760 * p) + .2 * hell * np.exp(-p * 900) * np.sin(2 * np.pi * 1850 * p)
    X = np.fft.rfft(x) * np.fft.rfft(ker, n); y = np.fft.irfft(X, n); nz = np.tile(R.standard_normal(n), 3); nz = bp(nz, 300, 3800)[n:2 * n]; e = np.abs(y) / np.abs(y).max(); y = y / np.abs(y).max() + nz * (.05 + .16 * e) * hell; return np.tanh(y * 1.9)
aus('motor1', motor(46, .08, .7), .8, 1); aus('motor2', motor(104, .05, 1.2), .8, 1)
# Schwebeantrieb
s = 2.0; aus('schweb', sum(np.sin(2 * np.pi * f * t_(s) + i) * a for i, (f, a) in enumerate([(110, 1), (111, .8), (220.5, .5), (330, .3), (441, .22), (663, .12)])) * (1 + .15 * np.sin(2 * np.pi * 7 * t_(s))), .6, 1)
# Reifenquietschen (Schleife): stick-slip aus verstimmten Resonanzen
n = int(1.6 * SR); q = np.zeros(n)
for f, a in ((986, 1), (1235, .7), (1490, .5), (1973, .4), (2480, .22)):
    m = np.fft.irfft(np.concatenate([[0], R.standard_normal(14) + 1j * R.standard_normal(14), np.zeros(n // 2 - 14)]), n); m /= np.abs(m).max(); fr = round(f * 1.6) / 1.6; ph = 2 * np.pi * fr * np.arange(n) / SR + 5.5 * m; q += a * np.tanh(2.2 * np.sin(ph)) * (1 + .4 * np.roll(m, n // 3))
nz = np.tile(R.standard_normal(n), 3); aus('quietsch', q + .9 * bp(nz, 700, 3600)[n:2 * n], .6, 1)
nz = np.tile(R.standard_normal(2 * SR), 3); aus('wind', bp(nz, 180, 1400, 1)[2 * SR:4 * SR], .6, 1); aus('gelaende', lp(nz, 420)[2 * SR:4 * SR] * (1 + .8 * np.abs(np.sin(2 * np.pi * 11 * t_(2)))), .7, 1)
# --- Turbo, Items, Treffer
def whoosh(s, a, b, spitze=.25): t = t_(s); f = a + (b - a) * np.minimum(1, t / (s * .6)); x = rau(s); o = np.zeros(len(t)); B = 512
for name, s, g in (('mini1', .55, 1), ('mini2', .7, 1.25), ('mini3', .9, 1.55)):
    t = t_(s); sweep = 380 * g * np.exp(np.log(3.2) * np.minimum(1, t / (s * .5))); x = .55 * saw(sweep, s) * env(s, .01, s * .7) + 1.2 * bp(rau(s), 500 * g, 5200) * env(s, .03, s * .8); aus(name, hall(mix((0, x), (0, glocke(79 + int(g * 4), .4), .6), (.05, glocke(83 + int(g * 6), .4), .5)), .4, .2))
t = t_(1.3); zisch = bp(rau(1.3), 260, 6500, 1) * env(1.3, .05, 1.0); tief = sin(62 + 60 * np.exp(-t * 5), 1.3) * env(1.3, .01, .8); aus('boost', hall(mix((0, zisch), (0, tief, 1.1), (0, saw(130 * np.exp(np.log(4) * np.minimum(1, t / .6)), 1.3) * env(1.3, .02, .7), .5)), .5, .2))
t = t_(.7); aus('pad', hall(.7 * saw(300 * np.exp(np.log(5) * np.minimum(1, t / .35)), .7) * env(.7, .01, .5) + bp(rau(.7), 900, 7000) * env(.7, .02, .5), .4, .2))
bumm = lade('riftzone/app/assets/sfx/explosion-1.mp3'); aus('boom', mix((0, norm(bumm)), (0, sin(40 + 70 * np.exp(-t_(1) * 9), 1) * env(1, .004, .8), .8), (0, lp(rau(1.4), 900) * env(1.4, .004, 1.0), .9)))
k1, k2 = lade('pride-city/assets/audio/sfx/crash1.m4a'), lade('pride-city/assets/audio/sfx/crash2.m4a')
aus('hit', mix((0, norm(k1)[:int(1.0 * SR)], .8), (0, sin(150 * np.exp(-t_(.4) * 6) + 40, .4) * env(.4, .003, .3), 1.0), (.05, sin(700 + 500 * np.sin(2 * np.pi * 9 * t_(.8)), .8) * env(.8, .02, .7), .22)))
aus('wall', mix((0, norm(k2)[:int(.45 * SR)] * np.linspace(1, 0, int(.45 * SR)), .6), (0, sin(110 * np.exp(-t_(.2) * 8) + 35, .2) * env(.2, .002, .15), 1), (0, bp(rau(.25), 1800, 7000) * env(.25, .002, .2), .35)))
aus('bump', mix((0, sin(170 * np.exp(-t_(.16) * 14) + 60, .16) * env(.16, .002, .12)), (0, bp(rau(.12), 500, 2500) * env(.12, .002, .08), .5)))
aus('smash', mix((0, lp(rau(.7), 1500) * env(.7, .003, .4)), *[(R.uniform(0, .3), bp(rau(.05), 400, 3000) * env(.05, .002, .04), R.uniform(.4, 1)) for _ in range(16)], (0, sin(90 * np.exp(-t_(.3) * 7) + 40, .3) * env(.3, .002, .25), 1)))
t = t_(.65); aus('slip', hall(sin(1250 * np.exp(-t * 2.8) + 60 * np.sin(2 * np.pi * 13 * t), .65) * env(.65, .01, .6) + .3 * bp(rau(.65), 1500, 5000) * env(.65, .01, .3), .3, .2))
aus('splat', mix((0, lp(rau(.25), 1100) * env(.25, .003, .14)), (.02, sin(420 * np.exp(-t_(.2) * 11) + 90, .2) * env(.2, .003, .16), .8), (.09, bp(rau(.12), 700, 2600) * env(.12, .004, .08), .5)))
aus('throw', bp(rau(.38), 500, 3200) * np.sin(np.pi * np.linspace(0, 1, int(.38 * SR))) ** 2 + .4 * sin(240 + 420 * t_(.38), .38) * env(.38, .02, .3)); aus('drop', mix((0, sin(420 * np.exp(-t_(.22) * 7) + 90, .22) * env(.22, .003, .18)), (.13, sin(260 * np.exp(-t_(.14) * 9) + 80, .14) * env(.14, .003, .1), .6)))
t = t_(1.1); aus('rocket', mix((0, bp(rau(1.1), 350, 5200, 1) * env(1.1, .02, .9)), (0, saw(170 + 520 * np.minimum(1, t / .7), 1.1) * env(1.1, .02, .9), .35), (0, lp(rau(.2), 500) * env(.2, .003, .15), 1.2)))
aus('shield', hall(mix(*[(i * .05, glocke(m, .9, 1.3), .7) for i, m in enumerate((76, 83, 88, 95))], (0, sin(220 + 440 * t_(.5), .5) * env(.5, .05, .4), .3)), .8, .35))
t = t_(1.9); don = lp(rau(1.9), 700, 1) * env(1.9, .01, 1.7) * (1 + .7 * np.sin(2 * np.pi * 6.5 * t) * np.exp(-t)); kn = hp(rau(.09), 2200) * env(.09, .001, .05); aus('thunder', mix((0, kn, 1.4), (.03, hp(rau(.12), 1200) * env(.12, .001, .08)), (.02, don, 1.5), (0, saw(2600 * np.exp(-t_(.25) * 14) + 60, .25) * env(.25, .002, .2), .5)))
aus('fogs', lp(hp(rau(1.2), 500), 4200, 1) * np.sin(np.pi * np.linspace(0, 1, int(1.2 * SR)) ** .6) ** 2)
aus('coin', hall(mix((0, glocke(88, .2)), (.065, glocke(95, .55, 1.4))), .3, .15)); aus('box', hall(mix((0, hp(rau(.25), 3000) * env(.25, .002, .12), .5), *[(i * .045, glocke(m, .35), .8) for i, m in enumerate((79, 83, 86, 91, 95))]), .5, .25)); aus('got', hall(mix((0, glocke(84, .3)), (.07, glocke(91, .6))), .5, .3)); aus('rolle', mix((0, glocke(86, .06, .5))), .5)
aus('lap', hall(mix(*[(i * .09, glocke(m, .6), .9) for i, m in enumerate((72, 79, 84, 88))]), .6, .3)); aus('swap', hall(mix((0, bp(rau(.3), 600, 4000) * np.sin(np.pi * np.linspace(0, 1, int(.3 * SR))) ** 2), (.12, glocke(83, .4), .6)), .3, .2)); aus('trick', hall(mix((0, sin(520 + 900 * t_(.3), .3) * env(.3, .01, .28), .6), (.12, glocke(91, .5)), (.2, glocke(96, .5))), .5, .3))
aus('beep', mix((0, (sin(660, .22) + .4 * sin(1320, .22)) * env(.22, .003, .2)))); aus('beep2', hall(mix((0, (sin(1320, .8) + .5 * sin(1980, .8) + .35 * saw(660, .8)) * env(.8, .003, .75))), .5, .25))
aus('tick', glocke(91, .06, .4), .5); aus('click', mix((0, hp(rau(.02), 2500) * env(.02, .001, .01), .5), (0, sin(900, .05) * env(.05, .002, .03))), .6); aus('select', hall(mix((0, glocke(79, .16)), (.06, glocke(86, .35))), .3, .2), .75); aus('back', mix((0, glocke(81, .12)), (.06, glocke(74, .25))), .7)
def hupe(ms, l=.42): t = t_(l); return np.tanh(sum(saw(hz(m) * (1 + .002 * np.sin(2 * np.pi * 6 * t)), l) for m in ms) * 1.4) * np.minimum(1, np.minimum(t / .012, (l - t) / .04))
aus('horn', hall(lp(mix((0, hupe((67, 71), .16)), (.22, hupe((67, 71), .34))), 4200), .3, .15)); aus('horn2', hall(lp(mix((0, hupe((72,), .12)), (.13, hupe((76,), .12)), (.26, hupe((79,), .12)), (.39, hupe((84,), .3))), 4800), .3, .15))
j1, j2 = lade('pride-city/assets/audio/sfx/cheers.m4a'), lade('pride-city/assets/audio/sfx/applause.m4a'); aus('jubel', mix((0, norm(j1), .9), (.1, norm(j2), .7))[:int(5 * SR)] * np.minimum(1, np.minimum(np.arange(min(int(5 * SR), max(len(j1), len(j2) + int(.1 * SR)))) / 4000, 1)), .85)
aus('stall', mix(*[(i * .13, lp(rau(.1), 300) * env(.1, .003, .07), 1 - i * .2) for i in range(4)], (0, bp(rau(.6), 1500, 5000) * env(.6, .05, .5), .3)))
