#!/usr/bin/env python3
"""Titanparcours: eigene Musik und Geräusche, vollständig hier erzeugt (numpy/scipy) – keine fremden Aufnahmen.
  python3 tools/titan-musik.py   → anmacha-funkparcours/assets/snd/*.mp3 (braucht ffmpeg)"""
import os, subprocess, tempfile
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR = 44100; OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'anmacha-funkparcours/assets/snd/'); R = np.random.default_rng(7)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def flt(x, f, t='low', o=2): return sosfilt(butter(o, np.array(f) / (SR / 2), t, output='sos'), x)
def env(n, a, d, s=0., r=.05):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-np.maximum(0, t - a) / d)); k = int(r * SR); e[-k:] *= np.linspace(1, 0, k) if k and n > k else 1; return e
def saw(f, n, det=(0,)):
    t = np.arange(n) / SR; o = np.zeros(n)
    for d in det:
        ph = (f * 2 ** (d / 1200) * t + R.random()) % 1; o += 2 * ph - 1
    return o / len(det)
def sweep(f0, f1, n, k=20): t = np.arange(n) / SR; f = f1 + (f0 - f1) * np.exp(-t * k); return np.sin(2 * np.pi * np.cumsum(f) / SR)
# --- Instrumente
C = {}
def memo(k, f):
    if k not in C: C[k] = f()
    return C[k]
def kick(): return memo('k', lambda: (lambda n: np.tanh(sweep(190, 47, n, 32) * env(n, .001, .16) * 1.9) + .25 * flt(R.normal(size=n), 3000, 'high') * env(n, .0005, .006))(int(.42 * SR)))
def snare(): return memo('s', lambda: (lambda n: .75 * flt(R.normal(size=n), [900, 9000], 'band') * env(n, .001, .085) + .6 * sweep(300, 180, n, 40) * env(n, .001, .06))(int(.32 * SR)))
def clap():
    def f():
        n = int(.3 * SR); x = flt(R.normal(size=n), [900, 4200], 'band'); e = sum(np.roll(env(n, .0005, .012 if i < 3 else .09), int(i * .011 * SR)) for i in range(4)); return x * e * .7
    return memo('c', f)
def hat(o=False): return memo('ho' if o else 'h', lambda: (lambda n: flt(R.normal(size=n), 7500, 'high') * env(n, .0005, .13 if o else .025) * .55)(int((.35 if o else .09) * SR)))
def crash(): return memo('cr', lambda: (lambda n: flt(R.normal(size=n), 4000, 'high') * env(n, .001, .6) * .5)(int(2.4 * SR)))
def taiko(p=62): return memo(('t', p), lambda: (lambda n: np.tanh(sweep(p * 2.1, p, n, 26) * env(n, .001, .3) * 1.8) * .9 + .3 * flt(R.normal(size=n), [200, 1500], 'band') * env(n, .001, .03))(int(1.0 * SR)))
def wood(p=900): return memo(('w', p), lambda: (lambda n: (np.sin(2 * np.pi * p * np.arange(n) / SR) + .5 * np.sin(2 * np.pi * p * 2.7 * np.arange(n) / SR)) * env(n, .0005, .03) * .6)(int(.15 * SR)))
def bass(m, d): n = int(d * SR); x = saw(hz(m), n, (-6, 6)) * .7 + np.sign(np.sin(2 * np.pi * hz(m - 12) * np.arange(n) / SR)) * .3; return np.tanh(flt(x, 620) * env(n, .004, .25, .55, .02) * 1.6)
def brass(ms, d, v=1.):
    n = int(d * SR); x = sum(saw(hz(m), n, (-9, 0, 8)) for m in ms) / len(ms) ** .7; b = flt(x, 1100); h = flt(x, 4200); e = env(n, .018, .22, .5, .06); return (b * .6 + h * e * .8) * e * v
def pad(ms, d): n = int(d * SR); x = sum(saw(hz(m), n, (-12, -5, 4, 11)) for m in ms) / len(ms); return flt(x, 1500) * env(n, .25, 3, .8, .35) * .6
def lead(m, d): n = int(d * SR); t = np.arange(n) / SR; vib = 1 + .006 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t * 4); ph = np.cumsum(hz(m) * vib) / SR; x = ((ph % 1) * 2 - 1) * .55 + np.sign(np.sin(2 * np.pi * ph * 1.003)) * .3; return flt(x, 3800) * env(n, .008, .5, .6, .05) * .7
def pluck(m, d=.7, b=.996):   # Zupfsaite (Karplus-Strong)
    def f():
        n = int(d * SR); p = int(SR / hz(m)); buf = R.uniform(-1, 1, p); o = np.empty(n); k = int(np.ceil(n / p)); 
        for i in range(k): o[i * p:(i + 1) * p] = buf[:max(0, min(p, n - i * p))]; buf = b * .5 * (buf + np.roll(buf, 1))
        return o * env(n, .001, d * .8, 0, .04)
    return memo(('p', m, d, b), f)
def flute(m, d): n = int(d * SR); t = np.arange(n) / SR; v = 1 + .008 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t * 3); ph = 2 * np.pi * np.cumsum(hz(m) * v) / SR; return (np.sin(ph) + .28 * np.sin(2 * ph) + .1 * np.sin(3 * ph) + .06 * flt(R.normal(size=n), [1500, 5000], 'band')) * env(n, .035, .6, .75, .06) * .5
def choir(ms, d): n = int(d * SR); x = sum(saw(hz(m), n, (-14, -6, 5, 13)) for m in ms) / len(ms); return (flt(x, [500, 900], 'band') + .7 * flt(x, [1000, 1400], 'band') + .3 * flt(x, [2300, 2900], 'band')) * env(n, .12, 3, .8, .25) * 1.5
IR = None
def reverb(x, w=.2, d=1.6):
    n = int(d * SR); t = np.arange(n) / SR; o = np.zeros((len(x) + n - 1, 2))
    for c in (0, 1): ir = flt(R.normal(size=n), [250, 6500], 'band') * np.exp(-t * 6.9 / d); ir /= np.sqrt((ir ** 2).sum()); o[:, c] = fftconvolve(x[:, c], ir)
    o[:len(x)] = o[:len(x)] * w + x; o[len(x):] *= w; return o
class Song:
    def __init__(s, bpm, bars, bpb=4): s.b = 60 / bpm; s.bars = bars; s.L = int(bars * bpb * s.b * SR); s.x = np.zeros((s.L + 4 * SR, 2)); s.d = np.zeros_like(s.x); s.duck = np.ones(s.L + 4 * SR)
    def add(s, beat, y, v=.5, pan=0, dry=False):
        i = int(beat * s.b * SR); t = s.d if dry else s.x; y = y[:len(t) - i]; t[i:i + len(y), 0] += y * v * min(1, 1 - pan); t[i:i + len(y), 1] += y * v * min(1, 1 + pan)
    def pump(s, beat): i = int(beat * s.b * SR); n = int(.24 * SR); s.duck[i:i + n] = np.minimum(s.duck[i:i + n], np.linspace(.42, 1, n) ** .8)
    def out(s, name, wet=.2, loop=True, gain=.9, kb=112):
        x = reverb(s.x * s.duck[:, None], wet) ; x[:len(s.d)] += s.d
        if loop: y = x[:s.L].copy(); t = x[s.L:]; m = min(len(t), s.L); y[:m] += t[:m]   # Nachhall an den Anfang → nahtlose Schleife
        else: y = x
        write(name, y, gain, kb)
def write(name, y, gain=.9, kb=96):
    if y.ndim == 1: y = np.stack([y, y], 1)
    if name.startswith('mus'):   # Klangbild: Bässe zähmen, Mitten und Höhen öffnen (zirkulär, Schleife bleibt nahtlos)
        f = np.fft.rfftfreq(len(y), 1 / SR); q = np.interp(np.log2(np.maximum(f, 1)), np.log2([1, 28, 45, 110, 250, 700, 2500, 6000, 20000]), [0, .05, .34, .42, .9, 1.7, 2.3, 2.1, 1.6]); y = np.fft.irfft(np.fft.rfft(y, axis=0) * q[:, None], len(y), axis=0)
    y = y / np.percentile(np.abs(y), 99.7) * .8; y = np.tanh(y * 1.15) * min(gain, .82)
    f = tempfile.mktemp('.wav'); wavfile.write(f, SR, (np.clip(y, -1, 1) * 32700).astype('<i2')); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-b:a', f'{kb}k', '-ar', '44100', OUT + name + '.mp3'], check=True); os.remove(f); print(name, round(len(y) / SR, 2), 's', os.path.getsize(OUT + name + '.mp3') // 1024, 'KB')

def drums(s, a, n, lvl=2):
    for bar in range(a, a + n):
        for q in range(4):
            t = bar * 4 + q; s.add(t, kick(), .8, dry=True); s.pump(t)
            if q % 2: s.add(t, snare(), .55, dry=True); s.add(t, clap(), .35, dry=True)
            for e in range(4): s.add(t + e * .25, hat(e == 2), .3 if e % 2 == 0 else .18, .25, dry=True)
        if lvl > 1:
            for t, v in ((1.75, .3), (3.5, .5)): s.add(bar * 4 + t, kick(), v, dry=True)
        if bar % 8 == 7:
            for i in range(8): s.add(bar * 4 + 2 + i * .25, snare(), .2 + i * .05, dry=True)
def menu():   # Studio-Hymne, 112 BPM, e-Moll
    s = Song(112, 24); P = [(40, (64, 67, 71)), (36, (60, 64, 67)), (43, (62, 67, 71)), (38, (62, 66, 69))]
    M = [(0, 76, 1.5), (1.5, 79, .5), (2, 83, 2), (4, 84, 1.5), (5.5, 83, .5), (6, 79, 2), (8, 83, 1), (9, 81, .5), (9.5, 79, .5), (10, 78, 2), (12, 81, 1.5), (13.5, 79, .5), (14, 78, 1), (15, 74, 1)]
    for bar in range(24):
        r, ch = P[bar % 4]; sec = bar // 8; s.add(bar * 4, pad(ch, 4 * s.b), .32)
        for i in range(8): s.add(bar * 4 + i * .5, bass(r + (12 if i % 4 == 3 else 0), s.b * .45), .34)
        if sec: s.add(bar * 4, choir([c for c in ch], 4 * s.b), .16)
        for i in range(16): s.add(bar * 4 + i * .25, pluck(ch[(i * 2) % 3] + 12 * (1 + (i // 3) % 2), .4), .11, .5 * (-1) ** i)
        if sec == 2 or bar in (7, 15): 
            for t in (0, .75, 1.5): s.add(bar * 4 + t, brass(ch, s.b * .6), .3)
    for c in range(8, 24, 4):
        for t, m, d in M: s.add(c * 4 + t, brass((m - 12, m - 24), d * s.b, .9), .3, -.15); (c >= 16) and s.add(c * 4 + t, lead(m, d * s.b), .16, .2)
    drums(s, 4, 20, 1); [s.add(b * 4, crash(), .3) for b in (0, 8, 16)]; [s.add(t * .5, taiko(58), .5) for t in range(0, 32, 3)]; s.out('mus-menu', .24)
def lauf():   # Renn-Track, 140 BPM, d-Moll
    s = Song(140, 32); P = [(38, (62, 65, 69)), (38, (62, 65, 69)), (34, (58, 62, 65)), (36, (60, 64, 67))]; riff = [0, 0, 12, 0, 0, 10, 0, 12, 0, 0, 7, 0, 10, 12, 0, 3]
    H = [(0, 74, .75), (.75, 77, .75), (1.5, 81, .5), (2, 79, 1), (3, 77, .5), (3.5, 76, .5), (4, 74, 1.5), (5.5, 72, .5), (6, 74, 2), (8, 77, .75), (8.75, 79, .75), (9.5, 82, .5), (10, 81, 1.5), (11.5, 79, .5), (12, 79, .75), (12.75, 76, .75), (13.5, 72, .5), (14, 76, 2)]
    for bar in range(32):
        r, ch = P[(bar // 2) % 4]; br = 16 <= bar < 20
        for i in range(16): (not br or i % 4 == 0) and s.add(bar * 4 + i * .25, bass(r + riff[i], s.b * .22), .36)
        if bar % 2 == 0: s.add(bar * 4, pad([c + 12 for c in ch], 8 * s.b), .2)
        if bar >= 8:
            for t in ((0, .75, 1.5, 2.5, 3.25) if bar % 4 == 3 else (0, 1.5)): s.add(bar * 4 + t, brass(ch, s.b * .35), .26, .2)
        for i in range(8): s.add(bar * 4 + i * .5 + .25, pluck(ch[i % 3] + 24, .25, .985), .1, -.4)
    for c in (8, 12, 20, 24, 28):
        for t, m, d in H: s.add(c * 4 + t, lead(m, d * s.b), .24); (c >= 24) and s.add(c * 4 + t, lead(m + 12, d * s.b), .1, .4)
    drums(s, 0, 16); drums(s, 20, 12); [s.add(64 + i * .5, taiko(66), .3 + i * .012) for i in range(32)]; [s.add(b * 4, crash(), .32) for b in (0, 8, 20, 28)]; s.out('mus-lauf', .14)
def burg():   # Burgfest: Pentatonik, Taiko, Zupfsaiten, Flöte, 126 BPM
    s = Song(126, 24); S = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79]; bs = [45, 45, 41, 43, 45, 45, 48, 43]
    A = [(0, 5, .5), (.5, 6, .5), (1, 7, 1), (2, 6, .5), (2.5, 5, .5), (3, 4, 1), (4, 3, .5), (4.5, 4, .5), (5, 5, 1.5), (6.5, 4, .5), (7, 3, 1), (8, 5, .5), (8.5, 6, .5), (9, 7, .5), (9.5, 8, .5), (10, 9, 1), (11, 8, 1), (12, 7, .5), (12.5, 6, .5), (13, 5, 1), (14, 6, .25), (14.25, 5, .25), (14.5, 4, .5), (15, 5, 1)]
    for bar in range(24):
        for t, v in ((0, .9), (.75, .4), (1.5, .6), (2, .8), (2.75, .4), (3, .55), (3.5, .6)): s.add(bar * 4 + t, taiko(58 if t in (0, 2) else 84), v * .7, dry=True)
        for i in range(8): s.add(bar * 4 + i * .5, wood(1100 if i % 2 else 760), .16, .4 if i % 2 else -.4)
        for i in range(4): s.add(bar * 4 + i, bass(bs[bar % 8] - (0 if i % 2 == 0 else -12), s.b * .4), .3); s.add(bar * 4 + i + .5, pluck(bs[bar % 8] + 24, .3), .25)
        for q in (1, 3): s.add(bar * 4 + q, clap(), .3, dry=True)
        s.add(bar * 4 + 3.5, hat(True), .25, dry=True)
    for c in range(0, 24, 4):
        for t, k, d in A:
            if c < 8 or c >= 12: s.add(c * 4 + t, pluck(S[k] + 12, d * s.b + .35), .42, -.2)
            if c >= 4: s.add(c * 4 + t, flute(S[k] + 12, d * s.b * .95), .3 if c != 12 else .12, .25)
            if c >= 16: s.add(c * 4 + t, brass((S[k],), d * s.b, 1), .22)
    [s.add(b * 4, crash(), .25) for b in (0, 8, 16)]; s.out('mus-burg', .18)
def sieg():
    s = Song(120, 4); 
    for t, c, d in ((0, (60, 64, 67), .3), (.5, (60, 64, 67), .3), (1, (60, 64, 67), .3), (1.5, (65, 69, 72), 1), (3, (67, 71, 74), .5), (3.75, (67, 71, 74), .25), (4, (72, 76, 79, 84), 3.6)): s.add(t, brass(c, d * s.b * 1.6), .5); s.add(t, taiko(60), .7); s.add(t, bass(c[0] - 24, d * s.b), .4)
    s.add(4, crash(), .5); s.add(4, choir((72, 76, 79), 3.4 * s.b), .3); [s.add(4 + i * .25, pluck([84, 88, 91, 96][i % 4], .6), .2, .5 * (-1) ** i) for i in range(12)]; s.out('mus-sieg', .28, loop=False)

def crowd(d, f0, f1, e):   # Publikum: viele Stimmen aus gefiltertem Rauschen
    n = int(d * SR); x = np.zeros((n, 2)); t = np.arange(n) / SR
    for i in range(26):
        f = R.uniform(170, 420); g = np.cumsum(f * (1 + .1 * np.sin(2 * np.pi * R.uniform(.4, 1.6) * t + R.random() * 6)) * np.interp(t, [0, d * .3, d], [f0, f1, f0 * .95])) / SR; v = ((g % 1) * 2 - 1); c = R.uniform(600, 1300); v = flt(v, [c * .8, c * 1.25], 'band'); p = R.random(); x[:, 0] += v * p; x[:, 1] += v * (1 - p)
    nz = np.stack([flt(R.normal(size=n), [700, 5200], 'band') for _ in (0, 1)], 1); return (x * .5 + nz * .55) * e(t)[:, None]
def sfx():
    n = lambda d: int(d * SR); t = lambda d: np.arange(n(d)) / SR
    a = lambda *p: lambda q: np.interp(q, *zip(*p))
    write('jubel', reverb(crowd(3.4, 1, 1.25, a((0, 0), (.35, 1), (1.6, .9), (3.4, 0))), .3, 1.2)[:n(3.8)], .85); write('raunen', reverb(crowd(1.9, 1.1, .72, a((0, 0), (.2, 1), (.8, .8), (1.9, 0))), .3, 1.)[:n(2.2)], .8)
    write('atmo', (lambda c: (lambda y, k: np.concatenate([y[k:-k], y[-k:] * np.linspace(1, 0, k)[:, None] + y[:k] * np.linspace(0, 1, k)[:, None]]))(c, n(1)))(crowd(9, 1, 1, lambda q: 1 + .15 * np.sin(q * 1.1))), .5, 64)
    d = 1.5; x = flt(R.normal(size=n(d)), [250, 6500], 'band') * env(n(d), .004, .22) + 1.4 * flt(R.normal(size=n(d)), 420) * env(n(d), .002, .12) * 3 + sum(np.roll(np.pad(sweep(R.uniform(500, 1400), R.uniform(1200, 2600), 2200, 10) * env(2200, .003, .02), (0, n(d) - 2200)), n(R.uniform(.25, 1.1))) * R.uniform(.05, .25) for _ in range(26)); write('platsch', reverb(np.stack([x, np.roll(x, 90)], 1), .25, 1.)[:n(2)], .95)
    d = 1.6; q = t(d); x = np.sign(np.sin(2 * np.pi * 155 * q)) + np.sign(np.sin(2 * np.pi * 196 * q)) + saw(233, n(d), (-8, 8)); write('buzzer', reverb(np.stack([flt(x, 2600) * env(n(d), .004, 2, .9, .25)] * 2, 1), .35, 1.8)[:n(2.6)], .8)
    d = .5; write('griff', flt(R.normal(size=n(d)), [300, 2200], 'band') * env(n(d), .001, .03) + .5 * (np.sin(2 * np.pi * 1310 * t(d)) + np.sin(2 * np.pi * 2090 * t(d))) * env(n(d), .001, .07), .6)
    d = .45; write('wusch', flt(R.normal(size=n(d)), [500, 3500], 'band') * np.sin(np.pi * t(d) / d) ** 2, .5)
    d = .8; write('treffer', np.tanh(sweep(150, 45, n(d), 18) * env(n(d), .001, .14) * 2.4) + flt(R.normal(size=n(d)), 1200) * env(n(d), .001, .05) * 1.2, .9)
    d = 1.2; write('kanone', np.tanh(sweep(120, 34, n(d), 12) * env(n(d), .001, .28) * 3) + flt(R.normal(size=n(d)), 900) * env(n(d), .001, .16) * 2, .95)
    d = 2.8; q = t(d); write('gong', sum(np.sin(2 * np.pi * f * q + 2 * np.sin(q * 3)) * np.exp(-q * k) for f, k in ((98, .9), (157, 1.2), (233, 1.6), (311, 2.1), (447, 2.8), (612, 3.6))) * np.minimum(1, q * 300), .85)
    d = .9; write('tuer', flt(R.normal(size=n(d)), [400, 6000], 'band') * (env(n(d), .001, .05) + np.roll(env(n(d), .001, .08), n(.05)) * .7) + np.tanh(sweep(170, 70, n(d), 20) * env(n(d), .001, .08) * 2), .85)
    d = .5; write('bumms', np.tanh(sweep(130, 62, n(d), 25) * env(n(d), .001, .09) * 2.5) + .4 * wood(320)[:n(d)].sum() * 0, .85)
    d = .6; write('boing', np.sin(2 * np.pi * np.cumsum(260 + 240 * t(d) / d + 60 * np.sin(2 * np.pi * 17 * t(d)) * np.exp(-t(d) * 5)) / SR) * env(n(d), .003, .2), .6)
    d = .55; write('strahl', flt(R.normal(size=n(d)), [1400, 7000], 'band') * env(n(d), .02, .2), .45); d = .9; q = t(d); write('pfiff', np.sin(2 * np.pi * np.cumsum(2350 + 90 * np.sign(np.sin(2 * np.pi * 26 * q))) / SR) * env(n(d), .01, 2, .9, .08) + .1 * flt(R.normal(size=n(d)), 2000, 'high') * env(n(d), .01, 1), .5)
    d = 4.0; x = flt(R.normal(size=n(d + .5)), 170) * (1 + .5 * np.sin(2 * np.pi * 5.5 * t(d + .5))); k = n(.5); x[:k] = x[:k] * np.linspace(0, 1, k) + x[-k:] * np.linspace(1, 0, k); write('rollen', x[:-k], .8, 64)
    q = t(.9); write('punkt', sum(np.where(q >= i * .08, np.sin(2 * np.pi * hz(m) * (q - i * .08)) * np.exp(-np.maximum(0, q - i * .08) * 7), 0) for i, m in enumerate((79, 84, 88, 91))), .55)
    d = 1.4; q = t(d); write('aufbau', flt(R.normal(size=n(d)), [600, 8000], 'band') * (q / d) ** 2.5 + saw(110, n(d)) * 0 + np.sin(2 * np.pi * np.cumsum(180 + 900 * (q / d) ** 2) / SR) * (q / d) ** 2 * .4, .55)
if __name__ == '__main__': menu(); lauf(); burg(); sieg(); sfx()
