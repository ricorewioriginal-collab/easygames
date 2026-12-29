#!/usr/bin/env python3
"""Kart Rush: eigene Rennmusik. Alle Melodien, Akkordfolgen und Arrangements sind für dieses Spiel geschrieben.
Klänge: General-MIDI-SoundFont (TimGM6mb) plus eigene Synthesizer und Trommeln. Ausgabe: nahtlos loopende MP3s.
Aufruf: python3 musik.py ZIELORDNER [name …]"""
import sys, os, struct, subprocess, numpy as np
from numba import njit
SR = 44100; SF = '/usr/share/sounds/sf2/TimGM6mb.sf2'
# ---------------------------------------------------------------- SoundFont lesen
class Font:
    def __init__(s, pfad):
        b = open(pfad, 'rb').read(); C = {}
        def lies(a, e):
            while a < e - 8:
                n, l = b[a:a+4], struct.unpack('<I', b[a+4:a+8])[0]
                if n in (b'RIFF', b'LIST'): lies(a+12, a+8+l)
                else: C[n] = b[a+8:a+8+l]
                a += 8 + l + (l & 1)
        lies(0, len(b)); s.smp = np.frombuffer(C[b'smpl'], '<i2').astype(np.float32) / 32768
        g = lambda k, f: [struct.unpack(f, C[k][i:i+struct.calcsize(f)]) for i in range(0, len(C[k]) - struct.calcsize(f) + 1, struct.calcsize(f))]
        s.ph, s.pb, s.pg, s.ih, s.ib, s.ig, s.sh = g(b'phdr', '<20sHHHIII'), g(b'pbag', '<HH'), g(b'pgen', '<Hh'), g(b'inst', '<20sH'), g(b'ibag', '<HH'), g(b'igen', '<Hh'), g(b'shdr', '<20sIIIIIBbHH'); s.cache = {}
    def zonen(s, bank, prog, note, vel):
        k = (bank, prog, note, vel // 16)
        if k in s.cache: return s.cache[k]
        out = []; pi = next(i for i, p in enumerate(s.ph) if p[1] == prog and p[2] == bank)
        def gens(bag, gen, a): return dict((o, v) for o, v in gen[bag[a][0]:bag[a+1][0]])
        rng = lambda G, o, x: o not in G or (G[o] & 255) <= x <= ((G[o] >> 8) & 255)
        glob = {}
        for z in range(s.ph[pi][3], s.ph[pi+1][3]):
            G = gens(s.pb, s.pg, z)
            if 41 not in G: glob = G; continue
            if not rng(G, 43, note) or not rng(G, 44, vel): continue
            P = {**glob, **G}; ii = G[41]; ig = {}
            for y in range(s.ih[ii][1], s.ih[ii+1][1]):
                I = gens(s.ib, s.ig, y)
                if 53 not in I: ig = I; continue
                if not rng(I, 43, note) or not rng(I, 44, vel): continue
                Z = {**ig, **I}; sh = s.sh[I[53]]; ad = lambda o, d=0: Z.get(o, d) + P.get(o, 0); tc = lambda o: 2 ** (ad(o, -12000) / 1200)
                root = Z.get(58, -1); root = sh[6] if root < 0 else root
                cents = (note - root) * Z.get(56, 100) + ad(51) * 100 + ad(52) + sh[7]
                out.append((sh[1] + Z.get(0, 0) + 32768 * Z.get(4, 0), sh[2] + Z.get(1, 0) + 32768 * Z.get(12, 0), sh[3] + Z.get(2, 0) + 32768 * Z.get(45, 0), sh[4] + Z.get(3, 0) + 32768 * Z.get(50, 0), Z.get(54, 0) & 3,
                    sh[5] / SR * 2 ** (cents / 1200), 10 ** (-(ad(48) * 0.4) / 200), ad(17) / 1000, tc(33), tc(34), tc(35), tc(36), 10 ** (-max(0, ad(37)) / 200), tc(38), 8.176 * 2 ** (min(13500, ad(8, 13500)) / 1200)))
        s.cache[k] = out; return out
@njit(cache=True, fastmath=True)
def stimme(out, at, smp, a, e, ls, le, loop, step, gl, gr, dl, at_, ho, de, su, re, fc, n, bend):
    ph = 0.0; lp = 1 - np.exp(-2 * np.pi * min(fc, 18000) / 44100); y1 = 0.0; y2 = 0.0; N = len(out); lev = 0.0; rel = 1.0
    t0 = dl; t1 = t0 + at_; t2 = t1 + ho; mx = n + int(min(re, 2.5) * 44100) + 1; dk = np.exp(-6.9 / max(1.0, de * 44100)); rk = np.exp(-6.9 / max(60.0, min(re, 2.5) * 44100)); dec = 1.0
    for i in range(mx):
        j = at + i
        if j >= N: break
        t = i / 44100
        if i < n:
            if t < t0: lev = 0
            elif t < t1: lev = (t - t0) / max(1e-4, at_)
            elif t < t2: lev = 1
            else: dec *= dk; lev = su + (1 - su) * dec
        else: rel *= rk
        p = a + ph; ip = int(p)
        if ip + 1 >= e: break
        f = p - ip; x = smp[ip] * (1 - f) + smp[ip + 1] * f; y1 += lp * (x - y1); y2 += lp * (y1 - y2); v = (y2 if fc < 12000 else x) * lev * rel
        out[j, 0] += v * gl; out[j, 1] += v * gr; vib = 1.0
        if bend > 0 and t > 0.18: vib = 1 + bend * np.sin(2 * np.pi * 5.6 * t)
        ph += step * vib
        if (loop == 1 or loop == 3) and a + ph >= le and le > ls: ph -= (le - ls)
@njit(cache=True, fastmath=True)
def saegen(out, at, n, f, gl, gr, st, det, c0, c1, cd, atk, rel, sub, q):
    """Supersaw mit Filterhüllkurve"""
    P = np.random.rand(st); N = len(out); R = int(rel * 44100); yl = 0.0; bl = 0.0; yr = 0.0; br = 0.0
    for i in range(n + R):
        j = at + i
        if j >= N: break
        t = i / 44100; L = 0.0; Rr = 0.0
        for k in range(st):
            u = (k - (st - 1) / 2) / max(1, (st - 1) / 2) if st > 1 else 0.0; d = f * (1 + det * u) / 44100; P[k] += d
            if P[k] >= 1: P[k] -= 1
            x = 2 * P[k] - 1
            if P[k] < d: z = P[k] / d; x -= z + z - z * z - 1
            elif P[k] > 1 - d: z = (P[k] - 1) / d; x -= z * z + z + z + 1
            L += x * (1 - 0.7 * max(0, u)); Rr += x * (1 + 0.7 * min(0, u))
        s = sub * np.sin(2 * np.pi * f * 0.5 * t); L = L / np.sqrt(st) + s; Rr = Rr / np.sqrt(st) + s
        fc = c1 + (c0 - c1) * np.exp(-t / cd); g = 2 * np.sin(np.pi * min(fc, 9000) / 44100)
        yl += g * bl; bl += g * (L - yl - q * bl); yr += g * br; br += g * (Rr - yr - q * br)
        e = min(1.0, t / atk) * (1.0 if i < n else (1 - (i - n) / R) ** 2)
        out[j, 0] += yl * e * gl; out[j, 1] += yr * e * gr
# ---------------------------------------------------------------- Trommeln (eigene Synthese)
rng = np.random.default_rng(7)
def rausch(n): return rng.standard_normal(n).astype(np.float32)
def tief(x, f):
    X = np.fft.rfft(x); w = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / np.sqrt(1 + (w / f) ** 6), len(x)).astype(np.float32)
def hoch(x, f): return x - tief(x, f)
def t_(n): return np.arange(n) / SR
def kick(h=1.0, f1=48):
    t = t_(int(.42 * SR)); f = f1 + 190 * np.exp(-t * 46) + 30 * np.exp(-t * 9); p = np.cumsum(f) / SR; x = np.sin(2 * np.pi * p) * np.exp(-t * 8.5); x[:260] += hoch(rausch(260), 2500) * .35 * h * np.linspace(1, 0, 260); return np.tanh(x * 2.1) * .95
def snare(hell=1.0):
    t = t_(int(.3 * SR)); x = np.sin(2 * np.pi * (188 * t + 6 * (1 - np.exp(-t * 60)))) * np.exp(-t * 24) * .8; r = hoch(rausch(len(t)), 1700) * np.exp(-t * 15) * .75 * hell; k = tief(rausch(len(t)), 5200) * np.exp(-t * 42) * .7; return np.tanh((x + r + k) * 1.5) * .8
def clap():
    t = t_(int(.3 * SR)); x = np.zeros(len(t))
    for d in (0, .011, .023, .034): m = t >= d; x[m] += np.exp(-(t[m] - d) * (90 if d < .03 else 17))
    r = rausch(len(t)); return (tief(hoch(r, 900), 4200) * x * 1.1).astype(np.float32)
def hut(l=.045):
    n = int(max(.09, l * 4) * SR); t = t_(n); m = sum(np.sign(np.sin(2 * np.pi * f * t + f)) for f in (3271, 4187, 5410, 6743, 8111, 9377)) / 6; return hoch(m * .5 + rausch(n) * .5, 7200) * np.exp(-t / l) * .7
def crash():
    n = int(1.9 * SR); t = t_(n); m = sum(np.sin(2 * np.pi * f * t + f) for f in np.linspace(2100, 11800, 23)) / 12; return hoch(m * .3 + rausch(n) * .6, 3600) * np.exp(-t * 2.4) * .6
def tom(f):
    t = t_(int(.4 * SR)); return np.sin(2 * np.pi * np.cumsum(f * (1 + .7 * np.exp(-t * 22))) / SR) * np.exp(-t * 9) * .9
def shaker():
    n = int(.07 * SR); t = t_(n); return hoch(rausch(n), 5200) * np.sin(np.pi * np.minimum(1, t / .07)) ** 2 * .45
def riser(sek):
    n = int(sek * SR); x = rausch(n); t = np.linspace(0, 1, n); y = np.zeros(n, np.float32); s = 0.; return hoch(x, 1500) * t ** 2.4 * .35
KIT = {'k': kick(), 'K': kick(1.3, 44), 's': snare(), 'S': snare(1.4), 'c': clap(), 'h': hut(.028), 'o': hut(.13), 'x': crash(), 't': tom(98), 'T': tom(142), 'm': tom(196), 'z': shaker()}
# ---------------------------------------------------------------- Komposition
SKALEN = {'dur': [0, 2, 4, 5, 7, 9, 11], 'moll': [0, 2, 3, 5, 7, 8, 10], 'dor': [0, 2, 3, 5, 7, 9, 10], 'mix': [0, 2, 4, 5, 7, 9, 10], 'phr': [0, 1, 4, 5, 7, 8, 10], 'harm': [0, 2, 3, 5, 7, 8, 11], 'lyd': [0, 2, 4, 6, 7, 9, 11]}
class Lied:
    def __init__(s, bpm, grund, skala, takte, swing=0.0):
        s.b16 = 60 / bpm / 4; s.g = grund; s.sk = SKALEN[skala]; s.takte = takte; s.sw = swing; s.L = int(round(takte * 16 * s.b16 * SR)); n = s.L + SR * 4; s.spur = {}; s.n = n; s.font = FONT
    def bus(s, name, hall=.15, duck=0.0, g=1.0):
        if name not in s.spur: s.spur[name] = [np.zeros((s.n, 2), np.float32), hall, duck, g]
        return s.spur[name][0]
    def zeit(s, p): return int((p + (s.sw if int(p) % 2 else 0)) * s.b16 * SR)
    def ton(s, d): o, i = divmod(d, 7); return s.g + 12 * o + s.sk[i]
    def gm(s, bus, prog, p, l, m, v=.7, pan=0., bank=0, bend=0.):
        m = int(m); h = rng.uniform(-.004, .004) if bank == 0 else 0
        for z in s.font.zonen(bank, prog, m, int(v * 127)):
            pp = np.clip(pan + z[7], -1, 1); g = v ** 1.5 * z[6]
            stimme(bus, max(0, s.zeit(p) + int(h * SR)), s.font.smp, z[0], z[1], z[2], z[3], z[4], z[5], g * np.sqrt(.5 * (1 - pp)) * 1.4, g * np.sqrt(.5 * (1 + pp)) * 1.4, z[8], z[9], z[10], z[11], z[12], z[13], z[14], int(l * s.b16 * SR), bend)
    def saw(s, bus, p, l, m, v=.2, st=7, det=.011, c0=6000, c1=1800, cd=.18, atk=.004, rel=.09, sub=0., q=.7, pan=0.):
        saegen(bus, s.zeit(p), max(1, int(l * s.b16 * SR)), 440 * 2 ** ((m - 69) / 12), v * (1 - max(0, pan)), v * (1 + min(0, pan)), st, det, c0, c1, cd, atk, rel, sub, q)
    def drum(s, muster, von, bis, v=1.0, hall=.06, aus=()):
        """muster: {instrument: 16er- oder 32er-Zeichenkette, 1-9 = Lautstärke}"""
        B = s.bus('dr', hall, 0, 1)
        for ins, zeile in muster.items():
            zeile = zeile.replace(' ', '').replace('|', ''); L = len(zeile)
            for i in range(int(von * 16), int(bis * 16)):
                c = zeile[(i - int(von * 16)) % L]
                if c == '.' or i // 16 in aus: continue
                x = KIT[ins]; a = s.zeit(i); e = min(s.n, a + len(x)); g = v * (int(c) / 9) * rng.uniform(.93, 1.03); pan = {'h': .25, 'o': .3, 'z': -.35, 't': -.3, 'T': 0, 'm': .3, 'x': -.15}.get(ins, 0)
                B[a:e, 0] += x[:e - a] * g * (1 - max(0, pan)); B[a:e, 1] += x[:e - a] * g * (1 + min(0, pan))
    def eins(s, ins, p, v=1.0): s.drum({ins: str(9)}, p / 16, p / 16 + 1 / 16, v)
    def melodie(s, text, von, spiel, okt=0):
        """Tonfolge: '3:2 5 . 1\'' = Stufe:Länge(16tel); . Pause; ' Oktave hoch; , Oktave tief; # b Vorzeichen; | Taktstrich"""
        p = von * 16; l = 2
        for w in text.replace('|', ' ').split():
            if ':' in w: w, x = w.split(':'); l = float(x)
            if w == '.': p += l; continue
            d = int(''.join(c for c in w if c.isdigit())) - 1 + 7 * (w.count("'") - w.count(',') + okt); m = s.ton(d) + w.count('#') - w.count('b'); spiel(p, l, m); p += l
        return p / 16
    def akk(s, stufe, n=3, okt=0): return [s.ton(stufe - 1 + 2 * k + 7 * okt) for k in range(n)]
    def fertig(s, pfad, laut=-13.5, br='144k'):
        mix = np.zeros((s.n, 2), np.float32); hall = np.zeros((s.n, 2), np.float32); en = None
        if 'dr' in s.spur:   # Seitenkette: Flächen weichen der Kick
            d = np.abs(tief(s.spur['dr'][0].sum(1), 110)); h = 700; e = d[:len(d) // h * h].reshape(-1, h).max(1); o = np.zeros_like(e); v = 0.
            for i, x in enumerate(e): v = max(x, v * .86); o[i] = v
            en = np.interp(np.arange(s.n), np.arange(len(o)) * h, np.minimum(1, o / (np.percentile(o, 97) + 1e-6)))[:, None].astype(np.float32)
        for nme, (b, h, d, g) in s.spur.items():
            x = b * g
            if d and en is not None: x = x * (1 - d * en)
            mix += x; hall += x * h
        ir = rng.standard_normal((int(1.7 * SR), 2)).astype(np.float32) * np.exp(-np.arange(int(1.7 * SR)) / SR * 4.4)[:, None]; ir[:, 0] = tief(ir[:, 0], 6500); ir[:, 1] = tief(ir[:, 1], 6500); ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0)); N = 2 ** int(np.ceil(np.log2(s.n + len(ir))))
        for c in (0, 1): mix[:, c] += np.fft.irfft(np.fft.rfft(hoch(hall[:, c], 220), N) * np.fft.rfft(ir[:, c], N), N)[:s.n].astype(np.float32) * 1.0
        y = mix[:s.L].copy(); r = mix[s.L:]; y[:len(r)] += r   # Ausklang an den Anfang falten = nahtlose Schleife
        y = np.stack([hoch(np.tile(y[:, c], 1), 28) for c in (0, 1)], 1); y /= np.sqrt((y ** 2).mean()) + 1e-9; y *= 10 ** (laut / 20)
        # Limiter mit Vorausschau (im Kreis gerechnet, damit die Naht stimmt)
        pk = np.abs(y).max(1); h = 64; n = len(pk) // h; e = pk[:n * h].reshape(-1, h).max(1); g = np.minimum(1, .93 / np.maximum(e, 1e-6)); g3 = np.concatenate([g[-400:], g, g[:400]]); m = np.minimum.reduce([np.roll(g3, k) for k in range(-6, 1)]); v = 1.
        for i in range(len(m)): v = min(m[i], v + .0045); m[i] = v
        y *= np.interp(np.arange(len(y)), np.arange(n) * h + h / 2, m[400:-400])[:, None]; y = np.tanh(y * 1.02)
        vor, nach = int(.15 * SR), int(.35 * SR); z = np.concatenate([y[-vor:], y, y[:nach]]) if s.L > SR * 20 else y
        p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', br, pfad], stdin=subprocess.PIPE); p.communicate(z.astype('<f4').tobytes()); return s.L / SR
FONT = Font(SF)
from lieder import LIEDER
if __name__ == '__main__':
    ziel = sys.argv[1]; os.makedirs(ziel, exist_ok=True); wer = sys.argv[2:] or list(LIEDER)
    import json; J = os.path.join(ziel, 'musik.json'); D = json.load(open(J)) if os.path.exists(J) else {}
    for n in wer: sek = LIEDER[n](Lied).fertig(os.path.join(ziel, n + '.mp3'), br='144k'); D[n] = round(sek, 5); print(n, round(sek, 2), 's', os.path.getsize(os.path.join(ziel, n + '.mp3')) // 1024, 'KB', flush=True)
    json.dump(D, open(J, 'w'), indent=0)
