#!/usr/bin/env python3
"""AERU – eigene Klänge (synthetisch): Edelstein-Glöckchen je Wert, Kichern der Krümeldiebe, Puff, Pling, Boing, Kristallbruch,
   Drachen-Fanfare, Ei-Fund, Ring, Laterne, Superansturm. Aufruf: python3 tools/aeru/klaenge.py → aeru/assets/sfx/*.mp3"""
import numpy as np, os, subprocess, wave
SR = 44100; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'aeru', 'assets', 'sfx'); R = np.random.default_rng(3)
def t(d): return np.arange(int(SR * d)) / SR
def env(n, a=.003, r=.3):
    x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / r)
def bell(f, d=.9, r=.35, parts=((1, 1), (2.76, .45), (5.4, .25), (8.9, .12))):
    x = t(d); s = sum(a * np.sin(2 * np.pi * f * k * x) * np.exp(-x / (r / (1 + k * .4))) for k, a in parts); return s * env(len(x), .002, r * 2)
def noise(d): return R.standard_normal(int(SR * d))
def lp(x, a):
    y = np.zeros_like(x); s = 0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y
def hall(x, wet=.25):
    y = np.concatenate([x, np.zeros(int(SR * .6))]); out = y.copy()
    for dl, g in ((.037, .5), (.053, .4), (.071, .33), (.097, .25), (.131, .2)): k = int(SR * dl); out[k:] += y[:-k] * g * wet * 2
    return out
def save(n, x, vol=.85):
    x = x / (np.abs(x).max() + 1e-9) * vol; w = os.path.join(OUT, n + '.wav')
    with wave.open(w, 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-b:a', '96k', os.path.join(OUT, n + '.mp3')]); os.remove(w)
def mix(*parts):
    L = max(len(p) + int(o * SR) for o, p in parts); y = np.zeros(L)
    for o, p in parts: k = int(o * SR); y[k:k + len(p)] += p
    return y
# Edelsteine: höherer Wert = höher + mehr Töne
for v, (f, n) in {1: (1318, 1), 2: (1568, 2), 5: (1760, 2), 10: (2093, 3), 25: (2637, 4)}.items():
    s = mix(*[(i * .045, bell(f * [1, 1.26, 1.5, 2][i], .7, .18) * (1 - i * .15)) for i in range(n)]); save(f'gem{v}', hall(s, .35), .7)
# Kichern: kurze, gepresste Silben mit fallender Tonhöhe
def giggle():
    out = []
    for i in range(6):
        d = .085; x = t(d); f0 = 620 - i * 35 + R.uniform(-30, 30); ph = np.cumsum(2 * np.pi * (f0 + 80 * np.sin(x * 60)) / SR); s = np.sign(np.sin(ph)) * .3 + np.sin(ph * 2) * .4 + np.sin(ph * 3) * .2
        s *= np.sin(np.pi * x / d) ** 1.5; out.append(s); out.append(np.zeros(int(SR * .035)))
    return lp(np.concatenate(out), .35)
save('kichern', hall(giggle(), .2), .6)
x = t(.35); save('puff', lp(noise(.35) * np.exp(-x / .08), .12) + np.sin(2 * np.pi * 180 * x) * np.exp(-x / .05) * .5, .6)
save('pling', hall(bell(2400, .6, .12, ((1, 1), (2.4, .6), (4.1, .4), (6.3, .2))), .3), .55)
x = t(.45); f = 140 + 360 * np.exp(-x / .12); save('boing', np.sin(np.cumsum(2 * np.pi * f / SR)) * np.exp(-x / .2), .7)
x = t(1.1); cr = sum(bell(R.uniform(1800, 4200), .6, R.uniform(.04, .12)) for _ in range(9)); s = mix(*[(R.uniform(0, .25), bell(R.uniform(2000, 5000), .5, .06)) for _ in range(14)]); save('kristall', hall(mix((0, lp(noise(.5) * np.exp(-t(.5) / .1), .5) * .6), (0, s)), .4), .75)
# Drachen-Fanfare (Dur-Arpeggio mit Glocken)
def tone(f, d, k=.8):
    x = t(d); s = np.sin(2 * np.pi * f * x) + .35 * np.sin(4 * np.pi * f * x) + .15 * np.sin(6 * np.pi * f * x); return s * np.minimum(1, x / .01) * np.exp(-x / (d * k))
fan = mix((0, tone(523, .3)), (.12, tone(659, .3)), (.24, tone(784, .35)), (.38, tone(1047, 1.1, .6)), (.38, tone(784, 1.1, .6) * .5), (.38, bell(2093, 1.2, .4) * .5)); save('drache', hall(fan, .4), .7)
egg = mix((0, bell(1047, .8, .3)), (.1, bell(1319, .8, .3)), (.2, bell(1568, .8, .3)), (.32, bell(2093, 1.2, .5))); save('ei', hall(egg, .4), .7)
save('ring', hall(mix((0, bell(1568, .7, .2)), (.06, bell(2349, .8, .25))), .4), .6)
x = t(.7); save('lampe', hall(mix((0, lp(noise(.5) * np.exp(-t(.5) / .15), .25) * .7), (.05, bell(880, .7, .25) * .6)), .3), .65)
x = t(1.2); f = 200 + 900 * (1 - np.exp(-x / .4)); save('super', lp(np.sin(np.cumsum(2 * np.pi * f / SR)) * .5 + noise(1.2) * .4 * np.minimum(1, x / .2), .3) * np.exp(-x / .6), .7)
x = t(.25); save('ansturm', lp(noise(.25), .08) * np.sin(np.pi * x / .25) + np.sin(2 * np.pi * 90 * x) * np.exp(-x / .1) * .4, .5)
x = t(.18); save('schnauben', lp(noise(.18), .2) * np.sin(np.pi * x / .18) ** 2, .45)
x = t(.6); save('portal', hall(mix(*[(i * .05, bell(523 * 2 ** (i / 4), .6, .2) * .6) for i in range(8)]), .5), .6)
print('fertig')
