#!/usr/bin/env python3
"""Musik und Geräusche, komplett selbst erzeugt. Aufruf: python music.py <Ausgabeordner>"""
import sys, json, struct, subprocess, numpy as np
from multiprocessing import Pool
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100; pi = np.pi; RNG = np.random.default_rng(2)
def filt(x, f, kind='low', o=2): return sosfilt(butter(o, np.clip(np.array(f) / (SR / 2), 1e-4, .999), kind, output='sos'), x, axis=0)
def env(n, a, d, s=0., r=.02, hold=0): t = np.arange(n) / SR; e = np.minimum(t / max(a, 1e-4), 1) * (s + (1 - s) * np.exp(-np.maximum(t - a - hold, 0) / d)); k = min(n, int(r * SR)); e[-k:] *= np.linspace(1, 0, k); return e
mid = lambda m: 440 * 2 ** ((m - 69) / 12)
def inst(kind, m, dur, v=1.):
    f = mid(m); tail = {'marimba': .5, 'uke': .9, 'ep': 1.0, 'bell': 1.6, 'pad': .9, 'bass': .12, 'lead': .12, 'chip': .05, 'saw': .1, 'whistle': .15, 'tuba': .1, 'pluck': .5}[kind]; n = int((dur + tail) * SR); t = np.arange(n) / SR; s = lambda k: np.sin(2 * pi * f * k * t)
    if kind == 'marimba': return v * (s(1) * np.exp(-t * 7) + .35 * s(3.93) * np.exp(-t * 18) + .12 * s(9.2) * np.exp(-t * 40)) * env(n, .002, 9)
    if kind == 'uke' or kind == 'pluck':
        P = max(2, int(SR / f)); b = RNG.uniform(-1, 1, P); b = np.convolve(np.r_[b, b], np.ones(3) / 3, 'same')[P // 2:P // 2 + P]; dmp = .994 if kind == 'uke' else .985; reps = n // P + 2; out = []; 
        for _ in range(reps): out.append(b); b = dmp * .5 * (b + np.roll(b, 1))
        return v * 1.5 * np.concatenate(out)[:n] * env(n, .001, .8)
    if kind == 'ep': return v * .8 * np.sin(2 * pi * f * t + (1.4 * v * np.exp(-t * 5)) * s(1) + .25 * np.exp(-t * 22) * s(14)) * env(n, .003, .9)
    if kind == 'bell': return v * .6 * (s(1) * np.exp(-t * 2.2) + .5 * s(2.76) * np.exp(-t * 4) + .25 * s(5.4) * np.exp(-t * 8)) * env(n, .002, 9)
    if kind == 'pad': return v * .32 * sum(np.sin(2 * pi * f * (1 + d) * t + q) + .3 * np.sin(4 * pi * f * (1 + d) * t) for d, q in ((-.003, 0), (0, 1), (.0035, 2))) * env(n, .35, 9, 1, .8)
    if kind == 'bass': return v * np.tanh(1.6 * (s(1) + .25 * s(2))) * .8 * env(n, .005, .5, .45, .08)
    if kind == 'tuba': return v * .8 * (s(1) + .5 * s(2) + .22 * s(3)) * env(n, .02, .25, .3, .08)
    if kind == 'lead': vb = np.sin(2 * pi * 5.5 * t) * .006 * np.minimum(t * 4, 1); ph = 2 * pi * f * (t + np.cumsum(vb) / SR); return v * .45 * (np.sin(ph) + .33 * np.sin(3 * ph) + .15 * np.sin(5 * ph)) * env(n, .01, .5, .6, .08)
    if kind == 'whistle': vb = np.sin(2 * pi * 5.8 * t) * .008; ph = 2 * pi * np.cumsum(f * 2 * (1 + vb)) / SR; return v * .5 * (np.sin(ph) + .05 * RNG.standard_normal(n)) * env(n, .03, .8, .7, .1)
    if kind == 'chip': return v * .28 * np.sign(np.sin(2 * pi * f * t) + .5) * env(n, .002, .25, .4, .03)
    if kind == 'saw': return v * .22 * filt(sum(2 * ((f * (1 + d) * t) % 1) - 1 for d in (-.006, 0, .007)), 3200) * env(n, .004, .25, .35, .06)
def kick(v=1): t = np.arange(int(.35 * SR)) / SR; return v * np.sin(2 * pi * (48 * t + 9 * (1 - np.exp(-t * 32)))) * np.exp(-t * 9)
def snare(v=1): n = int(.22 * SR); t = np.arange(n) / SR; return v * (.7 * filt(RNG.standard_normal(n), [1200, 9000], 'band') * np.exp(-t * 20) + .4 * np.sin(2 * pi * 190 * t) * np.exp(-t * 28))
def clap(v=1): n = int(.25 * SR); t = np.arange(n) / SR; e = sum(np.where(t >= d, np.exp(-(t - d) * 60), 0) for d in (0, .012, .024)) + .6 * np.exp(-t * 18); return v * .5 * filt(RNG.standard_normal(n), [900, 5000], 'band') * e
def hat(v=1, l=.05): n = int(l * 4 * SR); t = np.arange(n) / SR; return v * .35 * filt(RNG.standard_normal(n), 7500, 'high') * np.exp(-t / l)
def shaker(v=1): n = int(.09 * SR); t = np.arange(n) / SR; return v * .3 * filt(RNG.standard_normal(n), [4000, 11000], 'band') * np.sin(pi * t / t[-1]) ** 2
def wood(v=1): n = int(.12 * SR); t = np.arange(n) / SR; return v * .6 * np.sin(2 * pi * 880 * t) * np.exp(-t * 55)
def snap(v=1): n = int(.12 * SR); t = np.arange(n) / SR; return v * .8 * filt(RNG.standard_normal(n), [1600, 3600], 'band') * np.exp(-t * 45)
C = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'M7': (0, 4, 7, 11), 'm7': (0, 3, 7, 10), '6': (0, 4, 7, 9), 'dim': (0, 3, 6), 'sus': (0, 5, 7)}; N = dict(C=0, Db=1, D=2, Eb=3, E=4, F=5, Gb=6, G=7, Ab=8, A=9, Bb=10, B=11)
def ch(s): r = s[:2] if s[1:2] == 'b' else s[:1]; return N[r], C[s[len(r):]]
class Song:
    def __init__(s, bpm, bars, sw=0.): s.b = 60 / bpm; s.n = int(bars * 4 * s.b * SR); s.L = np.zeros((s.n + SR * 4, 2)); s.send = np.zeros((s.n + SR * 4, 2)); s.sw = sw
    def put(s, x, beat, g=1., pan=0., rev=.15):
        q = beat % 1; beat = beat + (s.sw * s.b * 0 + s.sw) * (abs(q - .5) < .01); i = int(beat * s.b * SR); 
        if i >= s.n: i -= s.n
        e = min(len(x), len(s.L) - i); st = np.stack([x[:e] * np.cos((pan + 1) * pi / 4), x[:e] * np.sin((pan + 1) * pi / 4)], 1) * 1.3 * g; s.L[i:i + e] += st; s.send[i:i + e] += st * rev
    def out(s, path, k='112k'):
        n = int(1.4 * SR); t = np.arange(n) / SR; ir = np.stack([filt(RNG.standard_normal(n), [300, 6000], 'band') * np.exp(-t * 4.2) for _ in (0, 1)], 1) * .035; w = np.stack([fftconvolve(s.send[:, i], ir[:, i]) for i in (0, 1)], 1); x = np.zeros((s.n, 2)); mix = np.vstack([s.L, np.zeros((n, 2))]); mix[:len(w)] += w[:len(mix)]
        for a in range(0, len(mix), s.n): q = mix[a:a + s.n]; x[:len(q)] += q   # Ausklang an den Anfang legen: nahtlose Schleife
        x = np.tanh(x / np.percentile(np.abs(x), 99.7) * .8) * .8; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', k, path], input=(x * 32767).astype('<i2').tobytes(), check=True); print(path.split('/')[-1], round(s.n / SR, 1), 's')
PENT = [0, 2, 4, 7, 9]
def melody(s, kind, chords, rhythm, seed, base=72, g=.5, scale=(0, 2, 4, 5, 7, 9, 11), key=0, pan=.1, form='AABA'):
    r = np.random.default_rng(seed); motif = {}; steps = [o * 12 + x for o in (-1, 0, 1) for x in scale]
    for bar, c in enumerate(chords):
        root, iv = ch(c); sec = form[(bar // 4) % len(form)] + str(bar % 4 if bar % 4 != 2 else 0); rh = rhythm[bar % len(rhythm)]
        if sec not in motif: motif[sec] = [r.integers(-2, 3) for _ in range(16)]
        p = 7 + (bar % 2); tones = sorted({(root + i - key) % 12 for i in iv})
        for i, (bt, d) in enumerate(rh):
            p = int(np.clip(p + motif[sec][i], 5, 15)); m = steps[p]
            if i == 0 or d >= 1: m = min([o * 12 + q for o in (-1, 0, 1) for q in tones], key=lambda q: abs(q - m))
            s.put(inst(kind, base + key + m, d * s.b * .9, .9), bar * 4 + bt, g, pan, .3)
def home(p):
    s = Song(104, 16, .08); Q = ['C', 'Am7', 'F', 'G'] * 2 + ['F', 'Em', 'Dm7', 'G'] + ['C', 'Am7', 'F', 'G7']
    for b, c in enumerate(Q):
        r, iv = ch(c)
        for bt, d in ((0, 1), (1, .5), (1.5, .5), (2.5, .5), (3, 1)): [s.put(inst('uke', 60 + (r + i) % 12 + (12 if (r + i) % 12 < 0 else 0), d * s.b * .7, .7), b * 4 + bt + j * .02, .26, -.35) for j, i in enumerate(iv)]
        [s.put(inst('bass', 36 + r - (12 if r > 7 else 0) + q, .7 * s.b), b * 4 + bt, .42, 0, .02) for bt, q in ((0, 0), (1.5, 0), (2, 7), (3.5, 7))]; [s.put(kick(.7), b * 4 + x, .5, 0, 0) for x in (0, 2)]; [s.put(snap(), b * 4 + x, .5, .2, .3) for x in (1, 3)]; [s.put(shaker(.6 + .4 * (x % 2)), b * 4 + x / 2, .5, .4, 0) for x in range(8)]
    melody(s, 'whistle', Q, [[(0, .5), (.5, .5), (1, 1), (2.5, .5), (3, 1)], [(0, 1), (1.5, .5), (2, 1.5)], [(0, .5), (.5, .5), (1, .5), (1.5, .5), (2, 1), (3, .5)], [(0, 1.5), (2, .5), (2.5, 1)]], 5, 60, .30); melody(s, 'marimba', Q, [[(.5, .5), (2, .5), (3.5, .5)]], 8, 72, .3, pan=.5); s.out(p + '/home.mp3')
def nacht(p):
    s = Song(66, 8); Q = ['FM7', 'Em7', 'Dm7', 'CM7', 'FM7', 'G6', 'Am7', 'CM7']
    for b, c in enumerate(Q):
        r, iv = ch(c); [s.put(inst('pad', 48 + (r + i) % 12, 4 * s.b), b * 4, .16, (j - 1.5) * .4, .5) for j, i in enumerate(iv)]; s.put(inst('bass', 36 + r, 3 * s.b, .6), b * 4, .22); [s.put(inst('bell', 72 + (r + iv[k % len(iv)]) % 12 + 12 * (k % 3 == 2), .5, .5), b * 4 + k * .5, .15, np.sin(k) * .6, .7) for k in range(8)]
    melody(s, 'ep', Q, [[(0, 1.5), (2, 1), (3, 1)], [(0, 3)]], 12, 72, .34); s.out(p + '/nacht.mp3', '96k')
def spass(p):
    s = Song(126, 16, .1); Q = ['C', 'C', 'F', 'C', 'G', 'F', 'C', 'G7'] * 2
    for b, c in enumerate(Q):
        r, iv = ch(c); [s.put(inst('tuba', 36 + r + q, .4 * s.b), b * 4 + x, .5, -.1, .05) for x, q in ((0, 0), (2, 7 if r < 5 else -5))]; [[s.put(inst('pluck', 60 + (r + i) % 12, .2, .8), b * 4 + x, .30, .3) for i in iv] for x in (1, 3)]; [s.put(wood(), b * 4 + x, .4, .5, .2) for x in (1, 1.5, 3)]; [s.put(kick(.6), b * 4 + x, .5, 0, 0) for x in (0, 2)]; [s.put(shaker(), b * 4 + x / 2, .4, -.4, 0) for x in range(8)]
    melody(s, 'marimba', Q, [[(0, .5), (.5, .5), (1, .5), (1.5, .5), (2, .5), (3, .5)], [(0, .5), (1, .5), (2, .5), (2.5, .5), (3, .5), (3.5, .5)]], 21, 72, .55); melody(s, 'whistle', Q, [[(2, 1), (3, .5)], [(0, 1)]], 4, 60, .2, pan=-.4); s.out(p + '/spass.mp3')
def party(p):
    s = Song(124, 16); Q = ['Am', 'F', 'C', 'G'] * 4
    for b, c in enumerate(Q):
        r, iv = ch(c); [s.put(kick(), b * 4 + x, .75, 0, 0) for x in range(4)]; [s.put(clap(), b * 4 + x, .6, 0, .3) for x in (1, 3)]; [s.put(hat(1, .06), b * 4 + x + .5, .5, .2, .05) for x in range(4)]; [s.put(hat(.5, .02), b * 4 + x / 4, .4, -.3, 0) for x in range(16)]; [s.put(inst('bass', 36 + r, .2 * s.b), b * 4 + x + .5, .55, 0, 0) for x in range(4)]
        [[s.put(inst('saw', 60 + (r + i) % 12, .3 * s.b), b * 4 + x, .55, (j - 1) * .6, .3) for j, i in enumerate(iv)] for x in (0, .75, 1.5, 2.5, 3.25)]; b >= 8 and [s.put(inst('chip', 72 + (r + iv[k % 3]) % 12, .1), b * 4 + k / 4, .22, np.sin(k * 1.7) * .7, .3) for k in range(16)]
    melody(s, 'lead', Q, [[(0, .75), (.75, .75), (1.5, .5), (2, 1), (3, .5)], [(0, .75), (.75, .75), (1.5, 1), (3, .5), (3.5, .5)]], 33, 69, .42, (0, 2, 3, 5, 7, 8, 10), 0); s.out(p + '/party.mp3')
def labor(p):
    s = Song(92, 8, .12); Q = ['Am', 'Dm', 'E7', 'Am', 'F', 'Dm', 'Bdim', 'E7']
    for b, c in enumerate(Q): r, iv = ch(c); [s.put(inst('tuba', 33 + (r + 3) % 12, .4), b * 4 + x, .5) for x in (0, 1.5, 2.5)]; [s.put(inst('pluck', 57 + (r + 3 + iv[k % len(iv)]) % 12, .15, .8), b * 4 + k / 2, .38, np.sin(k) * .5, .4) for k in range(8)]; [s.put(wood(.7), b * 4 + x, .4, .5, .4) for x in (.5, 1, 2, 3.5)]; s.put(kick(.5), b * 4, .5); s.put(snap(), b * 4 + 2, .5, -.3, .4)
    melody(s, 'bell', Q, [[(0, 1), (1.5, .5), (2, 1), (3.5, .5)], [(0, .5), (.5, .5), (1, 2)]], 13, 69, .5, (0, 2, 3, 5, 7, 8, 11)); s.out(p + '/labor.mp3', '96k')
def flitz(p):
    s = Song(152, 24); Q = ['C', 'G', 'Am', 'F'] * 4 + ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'G']
    for b, c in enumerate(Q):
        r, iv = ch(c); [s.put(kick(), b * 4 + x, .65, 0, 0) for x in (0, 1.5, 2)]; [s.put(snare(), b * 4 + x, .5, 0, .15) for x in (1, 3)]; [s.put(hat(.6 + .4 * (x % 2), .03), b * 4 + x / 2, .45, .3, 0) for x in range(8)]; [s.put(inst('bass', 36 + r + (12 if x % 2 else 0), .35 * s.b), b * 4 + x / 2, .42, 0, 0) for x in range(8)]; [[s.put(inst('saw', 60 + (r + i) % 12, .2), b * 4 + x, .30, (j - 1) * .7, .2) for j, i in enumerate(iv)] for x in (.5, 1.5, 2.5, 3.5)]
    melody(s, 'chip', Q, [[(0, .5), (.5, .5), (1, .5), (2, .5), (2.5, .5), (3, .5)], [(0, 1), (1.5, .5), (2, 1), (3.5, .5)]], 17, 72, .55, form='AABC'); s.out(p + '/flitz.mp3')
def denk(p):
    s = Song(96, 12, .1); Q = ['CM7', 'Am7', 'Dm7', 'G7', 'Em7', 'A7', 'Dm7', 'G7', 'FM7', 'Em7', 'Dm7', 'G7']
    for b, c in enumerate(Q): r, iv = ch(c); [[s.put(inst('ep', 60 + (r + i) % 12, d, .6), b * 4 + x, .20, (j - 1.5) * .4, .3) for j, i in enumerate(iv)] for x, d in ((0, .9), (1.5, .4), (2.5, .5))]; [s.put(inst('bass', 36 + r + q, .6), b * 4 + x, .42) for x, q in ((0, 0), (1.5, 7), (2, 12 if r < 6 else 0), (3, 7))]; [s.put(snap(.7), b * 4 + x, .5, .2, .4) for x in (1, 3)]; [s.put(shaker(.5), b * 4 + x / 2, .4, -.4, 0) for x in range(8)]; s.put(kick(.5), b * 4, .5)
    melody(s, 'marimba', Q, [[(0, .5), (1, .5), (1.5, .5), (3, .5)], [(.5, .5), (1, 1), (2.5, .5)]], 9, 72, .45); s.out(p + '/denk.mp3', '96k')
def winter(p):
    s = Song(84, 8); Q = ['G', 'Em7', 'C', 'D', 'G', 'Bm', 'C', 'D7']
    for b, c in enumerate(Q): r, iv = ch(c); [s.put(inst('pad', 48 + (r + i) % 12, 4 * s.b), b * 4, .13, (j - 1) * .5, .5) for j, i in enumerate(iv)]; [s.put(inst('uke', 55 + (r + 5 + iv[k % len(iv)]) % 12, .4, .7), b * 4 + k / 2, .30, -.3, .3) for k in range(8)]; s.put(inst('bass', 36 + r - 12 * (r > 7), 1.6), b * 4, .35); [s.put(hat(.5, .05), b * 4 + x, .3, .5, .5) for x in range(4)]
    melody(s, 'bell', Q, [[(0, 1), (1, .5), (1.5, .5), (2, 2)], [(0, 1.5), (2, 1), (3, 1)]], 41, 67, .5, key=0, scale=(0, 2, 4, 6, 7, 9, 11)); s.out(p + '/winter.mp3', '96k')
# ---------------- Geräusche ----------------
def T(d): return np.arange(int(d * SR)) / SR
def nz(d, lo, hi): return filt(RNG.standard_normal(int(d * SR)), [lo, hi], 'band')
def swp(d, f0, f1, k=1): t = T(d); f = f0 * (f1 / f0) ** ((t / d) ** k); return np.sin(2 * pi * np.cumsum(f) / SR)
def seq(*p):
    n = max(int(a * SR) + len(x) for a, x in p); o = np.zeros(n)
    for a, x in p: o[int(a * SR):int(a * SR) + len(x)] += x
    return o
def fart(d, f, w): t = T(d); fr = f * (1 + w * np.sin(2 * pi * 3.3 * t) + .25 * np.interp(t, np.linspace(0, d, 9), RNG.uniform(-1, 1, 9))) * (1 - .35 * t / d); ph = np.cumsum(fr) / SR; x = np.tanh(6 * (np.maximum(0, np.sin(2 * pi * ph)) ** 5)) - .3; return filt(x * (1 + .4 * nz(d, 200, 900)), [90, 1500], 'band') * np.minimum(t * 60, 1) * np.minimum((d - t) * 14, 1)
SFX = dict(
 pop=lambda: swp(.09, 380, 1100) * np.exp(-T(.09) * 24), klick=lambda: swp(.05, 1400, 700) * np.exp(-T(.05) * 70) * .7, auf=lambda: seq((0, swp(.12, 400, 900) * np.exp(-T(.12) * 14)), (.05, swp(.12, 700, 1400) * np.exp(-T(.12) * 18) * .6)), zu=lambda: swp(.14, 900, 380) * np.exp(-T(.14) * 16),
 mampf=lambda: seq(*[(i * .21, (nz(.12, 700, 4200) * np.exp(-T(.12) * 32) + .5 * nz(.12, 150, 600) * np.exp(-T(.12) * 25))) for i in range(5)]), schluck=lambda: seq((0, swp(.13, 240, 520, .6) * np.sin(pi * T(.13) / .13)), (.13, swp(.1, 420, 180) * np.exp(-T(.1) * 20))), schluerf=lambda: nz(.7, 900, 3600) * (.6 + .4 * np.sin(2 * pi * 31 * T(.7))) * np.sin(pi * T(.7) / .7),
 ruelps=lambda: filt(np.tanh(4 * np.sin(2 * pi * np.cumsum(92 + 30 * np.sin(2 * pi * 2.1 * T(.75)) + 18 * RNG.standard_normal(int(.75 * SR)).cumsum() / 900) / SR)) * (1 + .7 * nz(.75, 80, 700)), [180, 1300], 'band') * np.sin(pi * T(.75) / .75) ** .5,
 pups1=lambda: fart(.75, 95, .15), pups2=lambda: fart(1.3, 70, .25), pups3=lambda: fart(.35, 190, .3), quietsch=lambda: swp(.18, 900, 1900) * np.sin(pi * T(.18) / .18), boing=lambda: np.sin(2 * pi * np.cumsum(180 + 130 * np.exp(-T(.7) * 3) * np.sin(2 * pi * 13 * T(.7)) + 90) / SR) * np.exp(-T(.7) * 5), hupe=lambda: filt(np.sign(np.sin(2 * pi * 320 * T(.28))) + np.sign(np.sin(2 * pi * 402 * T(.28))), 2600) * np.minimum(T(.28) * 60, 1) * np.minimum((.28 - T(.28)) * 30, 1) * .5,
 klatsch=lambda: nz(.12, 700, 6000) * np.exp(-T(.12) * 45) * 1.6, bums=lambda: kick(1.2) + .3 * np.r_[nz(.1, 200, 1500) * np.exp(-T(.1) * 30), np.zeros(int(.35 * SR) - int(.1 * SR))], platsch=lambda: nz(.6, 400, 7000) * np.exp(-T(.6) * 8) + .4 * swp(.6, 300, 900) * np.exp(-T(.6) * 9), dusche=lambda: nz(2.4, 1500, 9000) * np.minimum(T(2.4) * 6, 1) * np.minimum((2.4 - T(2.4)) * 3, 1) * .7, blub=lambda: seq(*[(RNG.uniform(0, .8), swp(.07, f, f * 1.9) * np.sin(pi * T(.07) / .07) * .7) for f in RNG.uniform(300, 900, 12)]),
 schrubb=lambda: seq(*[(i * .16, nz(.13, 1800, 6500) * np.sin(pi * T(.13) / .13) * .8) for i in range(4)]), spuelung=lambda: nz(2.2, 250, 3500) * np.interp(T(2.2), [0, .2, 1.1, 1.7, 2.2], [0, 1, .8, .5, 0]) + .3 * swp(2.2, 300, 90) * np.interp(T(2.2), [0, 1, 1.8, 2.2], [0, .3, 1, 0]), schnarch=lambda: np.r_[filt(np.tanh(3 * np.sin(2 * pi * 46 * T(1.1))) * nz(1.1, 100, 900), 1000) * np.sin(pi * T(1.1) / 1.1) * 3, np.zeros(int(.3 * SR)), nz(.8, 900, 2600) * np.sin(pi * T(.8) / .8) * .35], schnurr=lambda: filt(np.tanh(3 * np.maximum(0, np.sin(2 * pi * 25 * T(1.8))) ** 4) * (1 + nz(1.8, 60, 400)), [60, 500], 'band') * (.7 + .3 * np.sin(2 * pi * .9 * T(1.8))) * np.minimum(T(1.8) * 5, 1) * np.minimum((1.8 - T(1.8)) * 5, 1),
 stern=lambda: seq((0, inst('bell', 88, .08) * .8), (.07, inst('bell', 95, .15))), muenzen=lambda: seq(*[(i * .055, inst('bell', 86 + [0, 4, 7, 12, 7, 12, 16][i], .05) * .6) for i in range(7)]), gewonnen=lambda: seq(*[(a, seq((0, inst('lead', m, d)), (0, .4 * inst('bell', m + 12, d)))) for a, m, d in ((0, 67, .1), (.13, 72, .1), (.26, 76, .1), (.39, 79, .25), (.65, 76, .1), (.78, 84, .55))]), verloren=lambda: seq(*[(i * .28, seq((0, inst('tuba', m, .24 if i < 3 else .7)), (0, .4 * inst('lead', m, .24 if i < 3 else .7)))) for i, m in enumerate((63, 62, 61, 58))]), levelup=lambda: seq(*[(i * .075, inst('bell', 67 + [0, 4, 7, 12, 16, 19, 24][i], .1)) for i in range(7)]),
 zauber=lambda: seq(*[(i * .035, inst('bell', 74 + PENT[i % 5] + 12 * (i // 5), .05) * .45) for i in range(16)]), falsch=lambda: seq((0, inst('chip', 50, .12)), (.15, inst('chip', 45, .25))), richtig=lambda: seq((0, inst('marimba', 76, .1)), (.09, inst('marimba', 83, .2))), wusch=lambda: nz(.35, 500, 5000) * np.sin(pi * T(.35) / .35) ** 2, sprung=lambda: swp(.22, 260, 720) * np.exp(-T(.22) * 8), knall=lambda: nz(1.1, 60, 3500) * np.exp(-T(1.1) * 5) * 1.4 + 1.2 * np.sin(2 * pi * np.cumsum(38 + 70 * np.exp(-T(1.1) * 9)) / SR) * np.exp(-T(1.1) * 4), foto=lambda: seq((0, nz(.03, 2000, 9000) * np.exp(-T(.03) * 90)), (.08, nz(.05, 1200, 7000) * np.exp(-T(.05) * 70))), klingel=lambda: np.r_[(np.sin(2 * pi * 1300 * T(.5)) + np.sin(2 * pi * 1050 * T(.5))) * (np.sin(2 * pi * 22 * T(.5)) > 0) * .5, np.zeros(int(.25 * SR)), (np.sin(2 * pi * 1300 * T(.5)) + np.sin(2 * pi * 1050 * T(.5))) * (np.sin(2 * pi * 22 * T(.5)) > 0) * .5], auflegen=lambda: seq(*[(i * .3, np.sin(2 * pi * 425 * T(.18)) * .6) for i in range(3)]),
 piep=lambda: seq((0, inst('chip', 84, .06)), (.12, inst('chip', 84, .06)), (.24, inst('chip', 91, .1))), ei=lambda: seq((0, nz(.08, 1500, 8000) * np.exp(-T(.08) * 50) * 1.3), (.2, nz(.1, 1200, 8000) * np.exp(-T(.1) * 40) * 1.5), (.3, swp(.25, 400, 1500) * np.exp(-T(.25) * 9))), rad=lambda: wood(.9), trommel=lambda: seq(*[(i * .045, snare(.4 + i * .02)) for i in range(24)]), jubel=lambda: nz(2.0, 500, 3200) * np.interp(T(2.0), [0, .25, 1.2, 2], [0, 1, .8, 0]) * (1 + .3 * np.sin(2 * pi * 7 * T(2.0))) * .8 + seq((0, np.zeros(int(2.0 * SR))), *[(RNG.uniform(0, 1.5), clap(.6)) for _ in range(26)])[:int(2.0 * SR)], donner=lambda: filt(RNG.standard_normal(int(2.2 * SR)), 180) * 6 * np.interp(T(2.2), [0, .05, .5, .8, 2.2], [0, 1, .5, .8, 0]), kick=lambda: seq((0, nz(.06, 300, 3000) * np.exp(-T(.06) * 50)), (0, kick(1))), geist=lambda: np.sin(2 * pi * np.cumsum(520 + 160 * np.sin(2 * pi * 1.6 * T(1.3))) / SR) * np.sin(pi * T(1.3) / 1.3) * .6)
def sfx(p):
    idx, blob = {}, b''
    for n, f in SFX.items():
        x = f(); x = np.r_[x, np.zeros(400)]; x = x / np.abs(x).max() * .85; r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=(x * 32767).astype('<i2').tobytes(), capture_output=True, check=True).stdout; idx[n] = [len(blob), len(r)]; blob += r
    h = json.dumps(idx).encode(); open(p + '/sfx.bin', 'wb').write(struct.pack('<I', len(h)) + h + blob); print('sfx', len(idx), len(blob) // 1024, 'KB')
if __name__ == '__main__':
    if sys.argv[2:] == ['sfx']: sfx(sys.argv[1]); sys.exit()
    with Pool(2) as q: [r.get() for r in [q.apply_async(f, (sys.argv[1],)) for f in (home, nacht, spass, party, labor, flitz, denk, winter, sfx)]]
