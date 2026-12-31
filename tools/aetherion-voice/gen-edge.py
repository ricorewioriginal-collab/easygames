#!/usr/bin/env python3
"""AETHERION – Sprachausgabe mit Microsoft Edge TTS (kostenlose neuronale Stimmen), je Satz eine MP3 (mono, 24 kHz, 32 kbit/s).
Eingabe: anmacha-quest-rpg/assets/vo/lines.json (node tools/aetherion-voice/collect.mjs), Ausgabe: assets/vo/<schlüssel>.mp3 + index.json.
Aufruf: pip install edge-tts && python3 tools/aetherion-voice/gen-edge.py
Jede Hauptfigur hat eine feste Stimme, Bewohner bekommen je nach Art (Mann, Frau, alt, Kind) eine Stimme aus einem Vorrat,
mit eigener Tonhöhe je Name – so klingt dieselbe Person immer gleich. Schlüssel = FNV-1a wie key() in js/stimme.js."""
import os, sys, json, re, asyncio, subprocess, tempfile
try:  # Cloud-Umgebung: eigenes Zertifikat des Proxys
    import certifi
    _ca = os.path.expanduser('~/.ccr/ca-bundle.crt')
    if os.path.exists(_ca):
        certifi.where = lambda: _ca
except ImportError:
    pass
import edge_tts

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'anmacha-quest-rpg', 'assets', 'vo')
PROXY = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy') or None
FORMAT = 'aeth-1'  # ändert sich Besetzung/Klang, werden alle Clips neu erzeugt
POLISH = ('silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,'
          'highpass=f=70,equalizer=f=200:t=q:w=1:g=1.5,equalizer=f=3500:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=90:makeup=2')
HALL = ',aecho=0.8:0.8:60|110:0.22|0.12'           # Isra, Erzähler leicht
GRUFT = ',aecho=0.8:0.7:90|170:0.3|0.18'           # Bosse
NORM = ',loudnorm=I=-16:TP=-1.5:LRA=8'

# Hauptfiguren: (Stimme, Tempo, Tonhöhe, Klang)
HELD = {
    'aren': ('de-DE-FlorianMultilingualNeural', '+0%', '+0Hz', ''),
    'mira': ('de-DE-AmalaNeural', '+6%', '+3Hz', ''),
    'borin': ('de-DE-KillianNeural', '-6%', '-9Hz', ''),
    'lyra': ('de-DE-SeraphinaMultilingualNeural', '+0%', '+0Hz', ''),
    'silas': ('de-AT-JonasNeural', '+4%', '+0Hz', ''),
    'fenn': ('de-CH-JanNeural', '-4%', '-2Hz', ''),
    'isra': ('de-DE-KatjaNeural', '-8%', '+2Hz', HALL),
}
ERZ = ('de-DE-ConradNeural', '-6%', '-2Hz', ',aecho=0.8:0.85:40|70:0.1|0.05')
POOL = {
    'mann': [('de-DE-ChristophNeural', 0), ('en-US-BrianMultilingualNeural', 0), ('en-US-AndrewMultilingualNeural', 0), ('de-DE-ConradNeural', 4), ('en-AU-WilliamMultilingualNeural', 0)],
    'frau': [('de-DE-TanjaNeural', 0), ('de-AT-IngridNeural', 0), ('de-CH-LeniNeural', 0), ('en-US-AvaMultilingualNeural', 0), ('en-US-EmmaMultilingualNeural', 0)],
    'alt_m': [('de-DE-ConradNeural', -8), ('de-DE-ChristophNeural', -10), ('en-US-BrianMultilingualNeural', -10)],
    'alt_f': [('de-AT-IngridNeural', -8), ('de-DE-TanjaNeural', -9), ('de-CH-LeniNeural', -8)],
    'kind_m': [('de-DE-FlorianMultilingualNeural', 30), ('de-DE-KillianNeural', 34)],
    'kind_f': [('de-DE-AmalaNeural', 30), ('de-CH-LeniNeural', 34)],
    'tier': [('en-US-EmmaMultilingualNeural', 22), ('de-DE-KillianNeural', 26)],
}
BOSS_W = {'Seraphine', 'seraphine', 'Dornenkönigin'}
FIX = {'koenigin': ('Königin Adelind', 'frau'), 'seraphine': ('Seraphine', 'boss'), 'nihl': ('Nihl', 'boss'), 'vorgal': ('Vorgal', 'boss'), 'pyrax': ('Pyrax', 'boss'), 'Echo': ('Echo', 'boss')}
LIMIT = int(os.environ.get('AE_VOICE_LIMIT', '0') or 0)


def key(text):
    h = 0x811c9dc5
    data = text.encode('utf-16-le')
    for i in range(0, len(data), 2):
        h ^= data[i] | (data[i + 1] << 8)
        h = (h * 16777619) & 0xffffffff
    d, n = '0123456789abcdefghijklmnopqrstuvwxyz', ''
    while True:
        n = d[h % 36] + n
        h //= 36
        if not h:
            return n


def nh(s):  # fester Zufall je Name
    return int(key(s or 'x'), 36)


def besetzung(name, art):
    if name in FIX:
        name, art = FIX[name]
    if art.startswith('held:'):
        return HELD.get(art[5:], ERZ)
    if art == 'erz':
        return ERZ
    if art == 'boss':
        if name in BOSS_W:
            return ('de-DE-SeraphinaMultilingualNeural', '-8%', '-10Hz', GRUFT)
        return ('de-DE-ConradNeural', '-12%', '-16Hz', GRUFT)
    pool = POOL.get(art, POOL['mann'])
    h = nh(name)
    v, p = pool[h % len(pool)]
    p += (h // 7) % 7 - 3  # jede Person etwas eigene Tonlage
    r = {'alt_m': -10, 'alt_f': -8, 'kind_m': 6, 'kind_f': 6}.get(art, 0) + (h // 49) % 7 - 3
    return (v, f'{r:+d}%', f'{p:+d}Hz', '')


def speakable(t):
    t = t.replace('*', '').replace('–', ', ').replace('—', ', ').replace('…', '... ').replace('&', 'und')
    t = re.sub(r'\s+', ' ', t).strip()
    return t


def prosody(rate, pitch, text):  # Ausrufe etwas lebhafter, Flüstern/… ruhiger
    r = int(rate.rstrip('%'))
    if text.rstrip().endswith('!'):
        r += 4
    return f'{r:+d}%', pitch


async def one(sem, l, done, fresh):
    text = l['t']
    k = key(text)
    f = os.path.join(ROOT, k + '.mp3')
    if os.path.exists(f) and not fresh:
        done[k] = 1
        return
    voice, rate, pitch, fx = besetzung(l.get('n', ''), l.get('a', 'erz'))
    rate, pitch = prosody(rate, pitch, text)
    last = None
    async with sem:
        for attempt in range(5):
            try:
                with tempfile.NamedTemporaryFile(suffix='.mp3', delete=False) as tmp:
                    raw = tmp.name
                await edge_tts.Communicate(speakable(text), voice, rate=rate, pitch=pitch, proxy=PROXY).save(raw)
                subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', raw, '-af', POLISH + fx + NORM, '-ac', '1', '-ar', '24000', '-b:a', '32k', f], check=True)
                os.unlink(raw)
                done[k] = 1
                return
            except Exception as err:  # Netz/Drosselung: kurz warten und erneut
                last = err
                await asyncio.sleep(2 + attempt * 3)
        print('FEHLER', text[:60], last, file=sys.stderr)


async def main():
    lines = json.load(open(os.path.join(ROOT, 'lines.json'), encoding='utf-8'))['lines']
    ip = os.path.join(ROOT, 'index.json')
    try:
        old = json.load(open(ip, encoding='utf-8'))
    except Exception:
        old = {}
    fresh = old.get('format') != FORMAT
    if LIMIT:
        lines = lines[:LIMIT]
    done, sem = {}, asyncio.Semaphore(8)
    await asyncio.gather(*[one(sem, l, done, fresh) for l in lines])
    keep = set(done)
    for fn in os.listdir(ROOT):  # verwaiste Clips entfernen
        if fn.endswith('.mp3') and fn[:-4] not in keep:
            os.unlink(os.path.join(ROOT, fn))
    json.dump({'format': FORMAT, 'k': sorted(keep)}, open(ip, 'w', encoding='utf-8'), separators=(',', ':'))
    print(len(keep), 'von', len(lines), 'Sätzen vertont')


asyncio.run(main())
