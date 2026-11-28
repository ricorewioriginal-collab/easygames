#!/usr/bin/env python3
"""Echte Sounds für RIFTZONE zusammenstellen.

Lädt die frei lizenzierten Aufnahmen aus liste.json (Freesound CC0, Kenney CC0, rubberduck CC0, Fantozzi CC0,
Musik von Kevin MacLeod CC BY 4.0), schneidet, normalisiert und speichert sie als MP3 nach
riftzone/client/public/assets/sfx/ und assets/music/. Schleifen werden nahtlos überblendet.

Aufruf (Repo-Wurzel):  python3 tools/riftzone-sounds/make.py
Braucht ffmpeg (mit libmp3lame), numpy und für das Fantozzi-Paket py7zr (pip install py7zr).
Zwischenspeicher: ~/.cache/riftzone-sounds (oder RZ_SOUND_CACHE).
"""
import io, json, os, subprocess, sys, urllib.request, zipfile
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.dirname(os.path.abspath(__file__))
OUT_SFX = os.path.join(ROOT, 'riftzone/client/public/assets/sfx')
OUT_MUS = os.path.join(ROOT, 'riftzone/client/public/assets/music')
CACHE = os.environ.get('RZ_SOUND_CACHE', os.path.expanduser('~/.cache/riftzone-sounds'))
RATE = 44100


def fetch(key, src):
    ext = os.path.splitext(src['file'].split('?')[0])[1]
    path = os.path.join(CACHE, key + ext)
    if not os.path.exists(path):
        os.makedirs(CACHE, exist_ok=True)
        print('  lade', src['file'])
        req = urllib.request.Request(src['file'], headers={'User-Agent': 'Mozilla/5.0 (riftzone-sounds)'})
        data = urllib.request.urlopen(req, timeout=120).read()
        with open(path, 'wb') as f:
            f.write(data)
    return path


def source_bytes(key, src, inner):
    path = fetch(key, src)
    if not inner:
        with open(path, 'rb') as f:
            return f.read()
    if path.endswith('.zip'):
        with zipfile.ZipFile(path) as z:
            return z.read(inner)
    if path.endswith('.7z'):
        import py7zr
        dst = path + '.d'
        if not os.path.exists(os.path.join(dst, inner)):
            with py7zr.SevenZipFile(path) as z:
                z.extractall(dst)
        with open(os.path.join(dst, inner), 'rb') as f:
            return f.read()
    raise SystemExit('Unbekanntes Paket: ' + path)


def decode(data, ch):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'pipe:0', '-ac', str(ch), '-ar', str(RATE), '-f', 'f32le', 'pipe:1'],
                       input=data, capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).reshape(-1, ch).copy()


def encode(a, path, kbps):
    ch = a.shape[1]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', str(ch), '-i', 'pipe:0',
                    '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-ar', str(RATE), path],
                   input=a.astype(np.float32).tobytes(), check=True)


def trim_lead(a, thr_db=-50):
    env = np.abs(a).max(1)
    thr = env.max() * 10 ** (thr_db / 20)
    idx = np.argmax(env > thr)
    return a[max(0, idx - int(0.002 * RATE)):]


def echo_tail(a):
    """Kurzer Raumhall-Schwanz für trocken abgeschnittene Einzelschüsse."""
    out = np.concatenate([a, np.zeros((int(0.35 * RATE), a.shape[1]), np.float32)])
    for ms, g in ((23, 0.35), (41, 0.25), (67, 0.18), (97, 0.12), (139, 0.08)):
        d = int(ms / 1000 * RATE)
        out[d:d + len(a)] += a * g
    return out


def process(e, src):
    stereo = e.get('stereo', False)
    a = decode(source_bytes(e['src'], src, e.get('inner')), 2 if stereo else 1)
    ss = int(e.get('ss', 0) * RATE)
    if e.get('loop'):
        t = int(e['t'] * RATE)
        x = int(min(2.0, e['t'] * 0.15) * RATE)
        t = min(t, len(a) - ss - x)  # kurze Quelle: Schleife entsprechend kürzen
        if t < x * 2:
            raise SystemExit(f"{e['name']}: Quelle zu kurz für die Schleife")
        seg = a[ss:ss + t + x]
        body = seg[x:t + x].copy()
        fi = np.linspace(0, 1, x, dtype=np.float32)[:, None]
        # Ende von body (= seg[t:t+x]) läuft in den Anfang (seg[0:x]) über → nahtlos zu body[0] = seg[x]
        body[-x:] = seg[t:t + x] * np.sqrt(1 - fi) + seg[0:x] * np.sqrt(fi)
        a = body
    else:
        a = a[ss:ss + int(e['t'] * RATE)] if e.get('t') else a[ss:]
        a = trim_lead(a)
        if e.get('pitch'):
            # höher/tiefer durch Umrechnen der Abtastrate (wie schnelleres Abspielen)
            n = int(len(a) / e['pitch'])
            xs = np.linspace(0, len(a) - 1, n)
            a = np.stack([np.interp(xs, np.arange(len(a)), a[:, c]) for c in range(a.shape[1])], 1).astype(np.float32)
        if e.get('echo'):
            a = echo_tail(a)
        # Ausblenden, damit nichts hart abreißt
        n_in = min(len(a), int(0.003 * RATE))
        a[:n_in] *= np.linspace(0, 1, n_in, dtype=np.float32)[:, None]
        fo = e.get('fade', 0.05)
        n = min(len(a), max(1, int(fo * RATE)))
        a[-n:] *= (np.linspace(1, 0, n, dtype=np.float32) ** 2)[:, None]
    # Gleichanteil entfernen und Spitze normalisieren
    a -= a.mean(0)
    pk = np.abs(a).max()
    if pk > 0:
        a *= 10 ** (e.get('peak', -1) / 20) / pk
    return a


def main():
    cfg = json.load(open(os.path.join(HERE, 'liste.json'), encoding='utf8'))
    os.makedirs(OUT_SFX, exist_ok=True)
    os.makedirs(OUT_MUS, exist_ok=True)
    for f in os.listdir(OUT_SFX):
        if f.endswith('.mp3'):
            os.remove(os.path.join(OUT_SFX, f))
    counts = {}
    for e in cfg['sounds']:
        counts[e['name']] = counts.get(e['name'], 0) + 1
    seen = {}
    for e in cfg['sounds']:
        n = e['name']
        seen[n] = seen.get(n, 0) + 1
        fname = f"{n}-{seen[n]}.mp3" if counts[n] > 1 else f"{n}.mp3"
        a = process(e, cfg['sources'][e['src']])
        kb = 128 if e.get('stereo') else 96
        encode(a, os.path.join(OUT_SFX, fname), kb)
        print(f"{fname:22s} {len(a) / RATE:5.2f}s  {cfg['sources'][e['src']]['author']}")
    with open(os.path.join(OUT_SFX, 'index.json'), 'w') as f:
        json.dump(counts, f, separators=(',', ':'), sort_keys=True)
    for m in cfg['music']:
        src = cfg['sources'][m['src']]
        path = fetch(m['src'], src)
        args = ['ffmpeg', '-v', 'error', '-y', '-ss', str(m.get('ss', 0)), '-i', path]
        if m.get('t'):
            fd = m.get('fade', 4)
            args += ['-t', str(m['t']), '-af', f"afade=t=out:st={m['t'] - fd}:d={fd}"]
        args += ['-ac', '2', '-ar', str(RATE), '-c:a', 'libmp3lame', '-b:a', '96k', os.path.join(OUT_MUS, m['name'] + '.mp3')]
        subprocess.run(args, check=True)
        print('Musik', m['name'], '←', src['title'])
    tot = sum(os.path.getsize(os.path.join(d, f)) for d in (OUT_SFX, OUT_MUS) for f in os.listdir(d))
    print(f'fertig, {tot / 1e6:.1f} MB')


if __name__ == '__main__':
    sys.exit(main())
