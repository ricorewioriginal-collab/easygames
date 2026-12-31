#!/usr/bin/env python3
"""Groove Arena – eigene Musikdateien einbauen: verkleinert Songs (AAC 96 kbit/s, ohne Zusatzdaten), misst Tempo, Tempo-Schwankung und Taktbeginn
und schreibt groove-arena/music/<id>.m4a sowie groove-arena/js/songs-data.js.
Aufruf:  python3 tools/make-groove-songs.py <Ordner mit den Originalen>     (braucht ffmpeg und numpy; nur Songs mit eigenen Rechten!)
Neuer Song: Zeile in SONGS ergänzen (Refrain = Phrasen zu 8 Schlägen; Vorschläge stehen in der Ausgabe), Tanz in groove-arena/js/dances.js (own) anlegen."""
import json, os, subprocess, sys
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'groove-arena'); SR, H, N = 22050, 220, 1024
# id: (Teil des Dateinamens, Grobtempo, Refrain-Phrasen, Angaben)
SONGS = [
 ('ricardo', 'Ricardo_Dont', 125, [[8, 14], [24, 30], [32, 38]], dict(title="Ricardo (Don't You Cry)", artist='Love United', style='disco', level=2, pride=1, dance='ricardo')),
 ('bleibhier', 'Ich_bleib_hier', 76.6, [[8, 12], [16, 22], [27, 32]], dict(title='Ich bleib hier (feat. Giftkind)', artist='Love United', style='pop', level=1, pride=1, dance='bleibhier')),
 ('cowboyheart', 'Cowboy_Heart', 140, [[19, 27], [37, 45], [53, 61]], dict(title='Cowboy Heart', artist='Love United', style='line', level=2, pride=1, dance='cowboyheart')),
 ('nightloud', 'Night_Goes_Loud', 130, [[9, 17], [26, 34], [42, 50]], dict(title='Night Goes Loud (feat. Love United & Mode:ReWi)', artist='Giftkind', style='party', level=3, pride=1, dance='nightloud')),
 ('tailormade', 'Love_Tailor_Made', 93.8, [[15, 23], [33, 41]], dict(title='Love Tailor Made (Tribute to Ellison “Red” Anderson)', artist='Giftkind', style='pop', level=1, world='beach', dance='tailormade')),
 ('cowboybeton', 'Cowboy_aus_Beton', 140, [[29, 37], [41, 49]], dict(title='Cowboy aus Beton', artist='Straßenkind', style='line', level=2, world='city', dance='cowboybeton')),
 ('nolines', 'No_Straight_Lines.mp3', 130.5, [[12, 20], [30, 37], [40, 50]], dict(title='No Straight Lines', artist='XXXPLICIT', style='party', level=3, pride=1, explicit=1, dance='nolines')),
 ('nolinesde', 'No_Straight_Lines_German', 131, [[14, 22], [31, 36], [40, 50]], dict(title='No Straight Lines (German)', artist='XXXPLICIT', style='party', level=3, pride=1, explicit=1, dance='nolines')),
 ('kinkypower', 'Kinky_Power', 130, [[13, 18], [26, 31], [35, 43]], dict(title='Kinky Power', artist='XXXPLICIT', style='party', level=3, world='disco', explicit=1, dance='kinkypower')),
 ('sextape', 'Sex_Tape', 130, [[12, 18], [25, 31], [38, 43]], dict(title='Sex Tape', artist='XXXPLICIT', style='hiphop', level=2, world='disco', explicit=1, dance='sextape')),
]

def onsets(f):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32); n = (len(x) - N) // H; w = np.hanning(N).astype('f4'); S = np.empty((n, N // 2 + 1), 'f4')
    for a in range(0, n, 4000):
        ix = np.arange(a, min(n, a + 4000))[:, None] * H + np.arange(N); S[a:a + len(ix)] = np.abs(np.fft.rfft(x[ix] * w))
    d = np.maximum(0, np.diff(np.log1p(50 * S), axis=0, prepend=np.log1p(50 * S[:1]))); loc = lambda v: (v - np.convolve(v, np.ones(101) / 101, 'same')).clip(0); a, lo = d[:, 1:].mean(1), d[:, 1:8].mean(1)
    return (np.arange(n) * H + N / 2) / SR, loc(a) / a.std() + loc(lo) / lo.std(), lo, S[:, :256], len(x) / SR

def beats(f, bpm):
    t, o, lo, S, dur = onsets(f); fr, sm = SR / H, np.convolve(o, np.hanning(7) / 3, 'same'); n, T = len(sm), 60 / bpm * SR / H
    C, P, lg = sm.copy(), np.full(n, -1), np.arange(int(T * .9), int(T * 1.1) + 1); pen = -600 * np.log(lg / T) ** 2   # Schlagverfolgung, nah am Grundtempo
    for i in range(int(T * 1.1) + 1, n):
        v = C[i - lg] + pen; j = int(np.argmax(v)); C[i] = sm[i] + v[j]; P[i] = i - lg[j]
    i, b = int(n - 2 * T + np.argmax(C[int(n - 2 * T):])), []
    while i > 0: b.append(i); i = P[i]
    bt = t[np.array(b[::-1])]; ix = np.arange(len(bt)); sb = np.array([np.polyval(np.polyfit(ix[max(0, i - 24):i + 25], bt[max(0, i - 24):i + 25], 1), i) for i in ix]); A, c = np.polyfit(ix, sb, 1)
    F = np.log1p(20 * np.array([S[int((x + .04) * fr):int((x + A * .9) * fr) + 1].mean(0) for x in sb if (x + A) * fr < n])); z = lambda v: (v - v.mean()) / v.std()   # Takt-Eins: Klangwechsel und Bass
    sc = z(np.r_[0, np.linalg.norm(np.diff(F, axis=0), axis=1)]) + .6 * z(np.array([lo[max(0, int((x - .05) * fr)):int((x + .07) * fr) + 1].max() for x in sb[:len(F)]])); p4 = int(np.argmax([sc[i::4].mean() for i in range(4)]))
    nov = np.array([np.linalg.norm(F[i - 8:i].mean(0) - F[i:i + 8].mean(0)) if 8 <= i < len(F) - 8 else 0 for i in range(len(F))]); p8 = p4 + 4 * int(np.argmax([nov[i::8].mean() for i in (p4, p4 + 4)]))
    ph = np.array([F[q:q + 8].reshape(-1) for q in range(p8, len(F) - 8, 8)]); X = ph - ph.mean(0); X /= np.linalg.norm(X, axis=1)[:, None]; R, m = X @ X.T, len(ph)
    rep = sorted(((max(float(np.mean([R[i + q, j + q] for q in range(4)])) for j in range(m - 3) if abs(i - j) > 3), i) for i in range(m - 3)), reverse=True)[:8]
    return dict(bpm=60 / A, spb=A, beat0=A * p8 + c, dur=dur, dev=[[round(float(A * i + c), 2), round(float(sb[i] - (A * i + c)), 3)] for i in range(0, len(sb), 16)], n=m, rep=sorted(i for _, i in rep))

if __name__ == '__main__':
    src = sys.argv[1]; files = os.listdir(src); os.makedirs(ROOT + '/music', exist_ok=True); out = []
    for id_, part, bpm, cho, o in SONGS:
        f = os.path.join(src, next(x for x in files if part in x)); r = beats(f, bpm); dst = '%s/music/%s.m4a' % (ROOT, id_); n = r['n'] + 1
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-map', '0:a', '-map_metadata', '-1', '-c:a', 'aac', '-b:a', '96k', '-ar', '44100', '-movflags', '+faststart', '-metadata', 'title=' + o['title'], '-metadata', 'artist=' + o['artist'], '-metadata', 'copyright=RicoReWi Musik & Media', dst], check=True)
        sec, p = [], 0
        for a, b in cho: sec += [['verse' if p else 'intro', p, a], ['chorus', a, b]]; p = b
        if p < n: sec.append(['bridge' if n - p > 3 else 'outro', p, n])
        out.append(dict(id=id_, **o, bpm=round(r['bpm'], 2), beat0=round(r['beat0'], 3), dur=round(r['dur'], 2), sec=sec, dev=r['dev'])); print(id_, '%.2f BPM · %.2f MB statt %.2f · Wiederholungen ab Phrase %s von %d' % (r['bpm'], os.path.getsize(dst) / 1e6, os.path.getsize(f) / 1e6, r['rep'], r['n']))
    open(ROOT + '/js/songs-data.js', 'w').write('// erzeugt von tools/make-groove-songs.py – sec = [Teil, von, bis] in Phrasen zu 8 Schlägen, dev = Tempo-Schwankung [Sekunde im Raster, Abweichung]\nwindow.GASongs = [\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in out) + '\n];\n')
