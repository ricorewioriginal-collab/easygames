#!/usr/bin/env python3
"""Stimmen für Funkhaus Reality mit freien Piper-Stimmen rechnen und je Stimme packen (Verzeichnis .json + MP3-Block .bin).
Modelle (piper Release v0.0.2): Kerstin und Thorsten CC0, Ramona, Eva K und Karlsson aus dem M-AILABS-Datensatz (frei nutzbar).
Aufruf: python3 -I bau.py texte.json <Modellordner> <Ziel assets/stimmen> [Stimme …]
Schlüssel wie schluessel() in FunkhausReality/stimme.js. Braucht: piper-tts, praat-parselmouth, numpy, ffmpeg."""
import unicodedata, sys, os, io, json, glob, wave, subprocess
import numpy as np
from multiprocessing import Pool
# Stimme -> (Modell, Formant, Tonlage, Tonumfang, Dauer, Textgruppe)
V = dict(f1=('kerstin', 1, 1, 1.1, 1, 'leute'), f2=('ramona', 1, 1, 1.1, .97, 'leute'), f3=('eva_k', 1, 1, 1.1, .97, 'leute'),
         m1=('thorsten', 1, 1, 1.1, .97, 'leute'), m2=('karlsson', 1, 1, 1.15, .97, 'leute'), m3=('thorsten', .89, .8, 1.15, 1, 'leute'),
         regie=('karlsson', .92, .84, .9, 1.04, 'regie'), rico=('thorsten', 1.05, 1.1, 1.3, .94, 'rico'))
def key(s):
    h = 0x811c9dc5
    b = s.encode('utf-16-le')
    for i in range(0, len(b), 2): h = ((h ^ (b[i] | b[i + 1] << 8)) * 16777619) & 0xffffffff
    d = '0123456789abcdefghijklmnopqrstuvwxyz'; n = ''
    while h: n = d[h % 36] + n; h //= 36
    return n or '0'
_m = {}
def roh(ordner, m, t):
    from piper import PiperVoice, SynthesisConfig
    if m not in _m: _m[m] = PiperVoice.load([f for f in glob.glob(os.path.join(ordner, '**', '*.onnx'), recursive=True) if m in os.path.basename(f)][0]); alt = _m[m].phonemize; _m[m].phonemize = lambda s: [list(unicodedata.normalize('NFC', ''.join(q))) for q in alt(s)]  # ç muss ein Zeichen sein, sonst fehlt der Ich-Laut
    b = io.BytesIO(); w = wave.open(b, 'wb'); _m[m].synthesize_wav(t, w, syn_config=SynthesisConfig(length_scale=1.0, noise_scale=.7, noise_w_scale=.85)); w.close(); b.seek(0); r = wave.open(b)
    return np.frombuffer(r.readframes(r.getnframes()), '<i2') / 32768., r.getframerate()
def clip(a):
    ordner, v, t = a; m, fo, to, um, da, _ = V[v]
    if t == 'PIEP': sr = 16000; y = np.sin(2 * np.pi * 1000 * np.arange(int(sr * .55)) / sr) * .16
    else:
        import parselmouth; from parselmouth.praat import call
        s = t.replace('…', ',').replace('’', "'"); s = s if s[-1] in '.!?,' else s + ('.' if t.isdigit() or ' ' not in t else ',')
        x, sr = roh(ordner, m, s); y = x
        try:
            q = parselmouth.Sound(x, sr); med = call(call(q, 'To Pitch', 0, 70, 450), 'Get quantile', 0, 0, .5, 'Hertz')
            if med == med and med: y = call(q, 'Change gender', 70, 450, fo, med * to, um, da).values[0]
        except Exception: pass
        e = np.sqrt(np.convolve(y ** 2, np.ones(320) / 320, 'same')); L = np.where(e > e.max() * .035)[0]; y = y[max(0, L[0] - 400):L[-1] + 1100]
        l = np.sqrt(np.mean(y[np.abs(y) > .01] ** 2)) or 1; y = y * (.13 / l); y = np.tanh(y * 1.1) / 1.1; n = 160; y[:n] *= np.linspace(0, 1, n); y[-n * 3:] *= np.linspace(1, 0, n * 3)
    d = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '24k', '-ar', '16000', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=(np.clip(y, -1, 1) * 32767).astype('<i2').tobytes(), capture_output=True, check=True).stdout
    return key(t), d
if __name__ == '__main__':
    T = json.load(open(sys.argv[1])); os.makedirs(sys.argv[3], exist_ok=True)
    Z = [str(i) for i in range(1, 21)]; G = dict(leute=T['leute'] + T['namen'] + ['Rico'], regie=T['regie'] + T['vornamen'] + Z + ['PIEP', 'und'], rico=T['rico'])
    with Pool(4) as p:
        for v in sys.argv[4:] or V:
            idx, blk = {}, b''
            for k, d in p.imap(clip, [(sys.argv[2], v, t) for t in dict.fromkeys(G[V[v][5]])], 8): idx[k] = [len(blk), len(d)]; blk += d
            open(f'{sys.argv[3]}/{v}.bin', 'wb').write(blk); json.dump(idx, open(f'{sys.argv[3]}/{v}.json', 'w'), separators=(',', ':')); print(v, len(idx), len(blk) // 1024, 'KB', flush=True)
