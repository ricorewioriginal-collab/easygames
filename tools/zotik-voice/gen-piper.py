#!/usr/bin/env python3
"""Zotik-Sprachclips mit freien Piper-Stimmen (Thorsten CC0, Kerstin CC0, Karlsson/Ramona/Eva K = M-AILABS, frei nutzbar) erzeugen.
Je Figur: Basisstimme + Praat-Umformung (Formanten, Tonlage, Tempo) -> eigene Stimme. Zotik selbst bleibt bei seiner festen Stimme (--skip Zotik ist Standard).
Aufruf: python3 gen-piper.py lines.json ../../zotik-src/public/voice <Modellordner> [--only A,B] [--all] [--new = nur Zeilen ohne Clip]
Ohne --all werden nur Figuren vertont, die schon Clips im index.json haben (Nebentexte wie Filter-/Ortsnamen bleiben stumm).
Schlüssel = FNV-1a("Wer|Text") base36 wie zvKey() in zotik-src/src/main.js. Brauchen: piper-tts, praat-parselmouth, numpy, ffmpeg."""
import sys, os, json, io, wave, subprocess
import numpy as np
from multiprocessing import Pool
def key(s):
    h = 0x811c9dc5
    for ch in s:
        for u in ([ord(ch)] if ord(ch) < 0x10000 else [0xd800 + ((ord(ch) - 0x10000) >> 10), 0xdc00 + ((ord(ch) - 0x10000) & 0x3ff)]):
            h ^= u; h = (h * 16777619) & 0xffffffff
    d = '0123456789abcdefghijklmnopqrstuvwxyz'; n = ''
    while h: n = d[h % 36] + n; h //= 36
    return n or '0'
# Modell: T Thorsten (m), K Karlsson (m), TE Thorsten emotional (m), Ke Kerstin (w), R Ramona (w), E Eva K (w)
M = dict(T='de_DE-thorsten-high', K='de_DE-karlsson-low', TE='de_DE-thorsten_emotional-medium', Ke='de_DE-kerstin-low', R='de_DE-ramona-low', E='de_DE-eva_k-x_low')
# Figur -> (Modell, Formantfaktor, Tonlagenfaktor, Tonumfang, Tempo-Dauer)
CAST = {
 'Erzähler': ('T', 1.0, .94, 1.15, 1.0), 'Professorium': ('K', .95, .86, 1.25, 1.1), 'Rovan': ('K', 1.0, 1.0, 1.1, 1.0), 'RiCARDO': ('TE', 1.0, 1.0, 1.2, .97),
 'Harlan': ('T', .93, .84, 1.1, 1.02), 'Falk': ('K', .93, .88, 1.1, 1.0), 'Kael': ('T', 1.05, 1.1, 1.25, .95), 'Toren': ('K', .9, .84, 1.0, 1.05),
 'Korrod': ('T', .8, .64, .9, 1.18), 'Ashen': ('K', .82, .68, .85, 1.15), 'Boro': ('K', .88, .78, 1.0, 1.05), 'Hanno': ('T', 1.0, 1.0, 1.2, .98),
 'Bruno': ('TE', .96, .88, 1.1, 1.0), 'Tomi': ('T', 1.25, 1.5, 1.3, .92), 'Finn': ('T', 1.12, 1.25, 1.3, .94), 'Orun': ('T', .85, .72, 1.0, 1.18),
 'Kharos': ('K', .85, .74, 1.0, 1.12), 'Neryx': ('T', .88, .78, 1.0, 1.12), 'Avarn': ('K', .9, .8, 1.0, 1.1), 'Magmarion': ('T', .8, .64, .9, 1.15),
 'Grauwächter': ('K', .75, .6, .8, 1.18), 'Garrik': ('K', .95, .95, 1.2, .98), 'Dieb': ('T', 1.1, 1.15, 1.3, .92), 'Kanalwächter': ('K', .88, .8, 1.0, 1.1),
 'Elyon': ('T', .95, .9, 1.1, 1.1), 'Erinnerungshüter': ('T', .9, .85, 1.0, 1.12), '???': ('K', .78, .7, .9, 1.1), 'Wegstein': ('K', .9, .85, 1.0, 1.05),
 'Lyra': ('Ke', 1.0, 1.0, 1.15, 1.0), 'Mira': ('R', 1.08, 1.12, 1.3, .95), 'Nia': ('R', 1.1, 1.2, 1.35, .93), 'Felli': ('E', 1.38, 1.55, 1.4, .9),
 'Eryn': ('Ke', 1.02, .95, 1.1, 1.0), 'Aera': ('E', 1.05, 1.1, 1.2, .98), 'Vexa': ('R', .88, .78, 1.1, 1.12), 'Mirrel': ('E', .98, 1.0, 1.1, 1.02),
 'Nerea': ('Ke', 1.05, 1.06, 1.2, .98), 'Nuri': ('E', 1.2, 1.32, 1.35, .93), 'Brenna': ('R', .98, .95, 1.1, 1.0), 'Sela': ('Ke', 1.04, 1.08, 1.15, .98),
 'Merle': ('R', 1.05, 1.1, 1.25, .97), 'Mirael': ('E', .98, .9, 1.1, 1.05), 'Mara': ('Ke', .97, .92, 1.1, 1.02), 'Veyra': ('R', .95, .86, 1.05, 1.06),
 'Ilse': ('R', .9, .84, 1.1, 1.1), 'Pia': ('E', 1.25, 1.4, 1.3, .93), 'Kind': ('E', 1.3, 1.45, 1.3, .93), 'Großmutter': ('R', .88, .8, 1.0, 1.15),
 'Hafenmeisterin': ('Ke', .95, .9, 1.2, 1.0), 'Stella': ('R', 1.05, 1.1, 1.25, .97), 'Wurzelkönigin': ('R', .9, .8, 1.0, 1.12), 'Astralgeist Solyra': ('E', .95, .88, 1.05, 1.1), 'Solyra': ('E', .95, .88, 1.05, 1.1),
 'Schattenkind': ('E', 1.2, 1.1, 1.0, 1.05),
}
MEN, WOM = ['T', 'K', 'TE'], ['Ke', 'R', 'E']
def spec(who, vox):
    if who in CAST: return CAST[who]
    h = 0
    for c in who: h = (h * 31 + ord(c)) & 0xffffffff
    g = (vox.get(who) or [None])[0] or ('w' if h & 1 else 'm')
    p = (vox.get(who) or [0, 1])[1]
    return ((WOM if g == 'w' else MEN)[h % 3], .9 + p * .1, max(.6, min(1.5, p)), 1.1, 1.0)
_voices = {}
def synth(model_dir, m, text):
    from piper import PiperVoice, SynthesisConfig
    if m not in _voices: _voices[m] = PiperVoice.load(os.path.join(model_dir, M[m] + '.onnx'))
    b = io.BytesIO(); w = wave.open(b, 'wb'); _voices[m].synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=1.0, noise_scale=.7, noise_w_scale=.85)); w.close(); b.seek(0)
    r = wave.open(b); return np.frombuffer(r.readframes(r.getnframes()), '<i2') / 32768., r.getframerate()
def job(a):
    model_dir, who, text, sp, out = a
    import parselmouth; from parselmouth.praat import call
    m, form, pf, rng, dur = sp
    x, sr = synth(model_dir, m, text.replace('…', '...').replace('’', "'"))
    s = parselmouth.Sound(x, sr)
    try:
        pit = call(s, 'To Pitch', 0, 70, 450); med = call(pit, 'Get quantile', 0, 0, .5, 'Hertz') or 120
        if abs(form - 1) > .01 or abs(pf - 1) > .01 or abs(rng - 1) > .01 or abs(dur - 1) > .01:
            y = call(s, 'Change gender', 70, 450, form, med * pf, rng, dur).values[0]
        else: y = x
    except Exception: y = x
    e = np.convolve(np.abs(y), np.ones(200) / 200, 'same'); i = np.where(e > .01)[0]
    if len(i): y = y[max(0, i[0] - 200):i[-1] + 700]
    y = y / max(1e-3, np.abs(y).max()) * .9; f = min(300, len(y) // 4); y[-f:] *= np.linspace(1, 0, f)
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', 'highpass=f=70,acompressor=threshold=-18dB:ratio=3,loudnorm=I=-18:TP=-2', '-ar', '24000', '-b:a', '32k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', out], input=(y * 32767).astype('<i2').tobytes(), capture_output=True)
    return who, text, r.returncode, r.stderr.decode()[:100]
if __name__ == '__main__':
    src, outd, md = sys.argv[1:4]
    only = set(sys.argv[sys.argv.index('--only') + 1].split(',')) if '--only' in sys.argv else None
    skip = set(sys.argv[sys.argv.index('--skip') + 1].split(',')) if '--skip' in sys.argv else {'Zotik'}
    d = json.load(open(src)); ip = os.path.join(outd, 'index.json'); index = json.load(open(ip))
    jobs = []
    for who, ls in d['lines'].items():
        if who in skip or (only and who not in only): continue
        if '--all' not in sys.argv and not any(key(who + '|' + t) in index for t in ls): continue
        sp = spec(who, d['vox'])
        for t in ls:
            if '--new' in sys.argv and key(who + '|' + t) in index: continue
            jobs.append((md, who, t, sp, os.path.join(outd, key(who + '|' + t) + '.mp3')))
    jobs.sort(key=lambda j: j[3][0])
    n = 0
    with Pool(int(os.environ.get('JOBS', 4))) as p:
        for who, t, rc, err in p.imap_unordered(job, jobs, chunksize=4):
            if rc: print('FEHLER', who, t[:40], err)
            else: index[key(who + '|' + t)] = key(who + '|' + t) + '.mp3'; n += 1
    json.dump(index, open(ip, 'w'), separators=(',', ':'), sort_keys=True); print(n, 'Clips von', len(jobs))
