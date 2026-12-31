#!/usr/bin/env python3
"""Stimmen: Thorsten-Stimme (CC0) über Piper, je Tier umgeformt (Tonhöhe, Formanten, Tempo). Aufruf: python voices.py <modell.onnx> <Ausgabe>"""
import sys, json, struct, subprocess, io, wave, numpy as np
RATE = '48k'
from multiprocessing import Pool
ALL = {  # Schlüssel: Sätze, die alle vier Tiere sprechen
 'hallo': ['Hallo! Da bist du ja endlich!', 'Na, auch schon wach?', 'Juhu! Mein Lieblingsmensch ist da!'],
 'hunger': ['Mein Bauch knurrt. Hörst du das?', 'Ich habe seit ungefähr drei Minuten nichts gegessen!', 'Essen! Jetzt! Bitte!'],
 'lecker': ['Mmmh! Lecker!', 'Noch einen! Nur einen! Oder sieben!', 'Das schmeckt wie Weihnachten!', 'Fünf Sterne! Gerne wieder!'],
 'baeh': ['Bäääh! Was ist das denn?', 'Igitt! Willst du mich vergiften?', 'Gemüse? Ernsthaft?'],
 'satt': ['Puh. Ich platze gleich.', 'Nichts geht mehr. Na gut, Nachtisch geht immer.'],
 'scharf': ['Heiß! Heiß! Heiß! Wasser!'],
 'muede': ['Ich bin gar nicht müde. Gäääähn.', 'Mein Akku ist bei zwei Prozent.'],
 'nacht': ['Gute Nacht. Aber kein Quatsch machen.', 'Schlaf gut. Ich zähle jetzt Pizzen.'],
 'morgen': ['Guten Morgen! Wo ist mein Frühstück?', 'Fünf Minuten noch. Bitte.'],
 'licht': ['Hallo? Licht aus! Ich will schlafen!'],
 'klo': ['Ich muss mal! Ganz! Dringend!', 'Notfall! Klo! Sofort!'],
 'fertig': ['Aaah. Viel besser.', 'Nicht reingehen. Für zehn Minuten.'],
 'dreck': ['Das war ich nicht. Das lag schon da.', 'Äh, kannst du das bitte wegmachen?'],
 'sauber': ['Ich glänze! Wo ist meine Sonnenbrille?', 'Ich rieche nach Erdbeere!'],
 'baden': ['Nicht in die Augen!', 'Blubber, blubber, blubber!'],
 'krank': ['Ich glaube, ich sterbe. Oder ich habe Schnupfen.', 'Mir ist ganz schwindelig.'],
 'gesund': ['Ich bin wieder fit! Zack!', 'Das hat geholfen. Schmeckt aber wie Socke.'],
 'liebe': ['Ich hab dich lieb!', 'Hihi! Weiter! Nicht aufhören!', 'Du bist mein bester Mensch.'],
 'kitzel': ['Hihihi! Hör auf! Nein, mach weiter!', 'Hahaha! Das kitzelt!'],
 'aua': ['Aua! Mein Fuß!', 'He! Das tut weh!'], 'nase': ['Finger weg von meiner Nase!', 'Honk!'], 'ohr': ['Zieh nicht an meinem Ohr!'], 'schwanz': ['Hey! Das ist mein Po!'],
 'genervt': ['Jetzt reicht es aber!', 'Ich sage das meiner Mama!'], 'schwindel': ['Alles dreht sich. Karussell!'],
 'langweilig': ['Mir ist langweilig. Spiel mit mir!', 'Wusstest du, dass Bananen krumm sind? Ich auch nicht.', 'La la la, la la la.', 'Ich denke gerade an Käse.'],
 'tanz': ['Und jetzt alle!', 'Das ist mein Lied!'], 'gewonnen': ['Gewonnen! Ich bin der Boss!', 'Jaaa! Wir sind unschlagbar!'], 'verloren': ['Das war nur zum Aufwärmen.', 'Der Schiri war gekauft!'],
 'neu': ['Wow! Steht mir das?', 'Ich sehe fantastisch aus!'], 'gross': ['Schau mal! Ich bin gewachsen!'], 'pups': ['Tschuldigung. War die Katze.', 'Hihihi. Das war ein Leiser.'], 'geschenk': ['Für mich? Du bist der Beste!'],
 'ja': ['Ja!', 'Joa.', 'Jaaaa!'], 'nein': ['Nein.', 'Nö!', 'Neeeein!'], 'haha': ['Hahahaha!', 'Hö hö hö.'], 'baehtel': ['Bäh!'], 'vielleicht': ['Vielleicht.', 'Frag mich morgen.'], 'hallotel': ['Ja, hallo?'], 'tschuess': ['Tschüss!', 'Ich lege jetzt auf. Klick.'],
 'trank': ['Was ist denn jetzt los?', 'Prost! Oh oh.'], 'gast': ['Oh! Besuch! Hallo!', 'Willkommen in meiner Bude!'], 'danke': ['Danke! Danke! Danke!', 'Dankeschön! Du bist super!'], 'chat': ['Hallo Chat!', 'Der Chat ist ja völlig verrückt!'], 'foto': ['Käsekuchen!'], 'garten': ['Es wächst! Es wächst!'], 'zu_muede': ['Zu müde zum Spielen.'], 'keine_seife': ['Wir haben keine Seife mehr!'], 'nichts_da': ['Der Kühlschrank ist leer. Eine Katastrophe!'],
}
OWN = [
 {'eigen': ['Hast du eine Möhre? Oder zehn?', 'Meine Ohren sind länger als dein Montag.', 'Hoppel, hoppel, hopp!', 'Ich bin flauschig und gefährlich!']},
 {'eigen': ['Ich trage mein Haus auf dem Rücken. Ohne Miete!', 'Schwimmen wir? Nein? Schade.', 'Bin ich ein Otter? Eine Schildkröte? Ja.', 'Mein Bauch ist keine Trommel. Doch.']},
 {'eigen': ['Schlau wie ein Fuchs. Ach so, bin ja einer.', 'Mein Schwanz braucht einen eigenen Stuhl.', 'Ich habe einen Plan. Er ist schlecht.', 'Ringelingeling, sagt der Fuchs.']},
 {'eigen': ['Ich kann Feuer spucken! Also, fast.', 'Rooaar! Hattest du Angst?', 'Ich sammle Gold. Und Socken.', 'Eines Tages bin ich riesig. Morgen vielleicht.']},
]
V = [('fluffi', 1.34, 335, 1.45, .86), ('nubbi', 1.10, 178, 1.5, 1.05), ('foxi', 1.24, 278, 1.6, .82), ('drachi', 1.17, 225, 1.7, .92)]
def tts(args):
    from piper import PiperVoice, SynthesisConfig
    model, text = args; global _v
    try: _v
    except NameError: _v = PiperVoice.load(model)
    b = io.BytesIO(); w = wave.open(b, 'wb'); _v.synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=1.02, noise_scale=.75, noise_w_scale=.9)); w.close(); b.seek(0); r = wave.open(b); return np.frombuffer(r.readframes(r.getnframes()), '<i2') / 32768., r.getframerate()
def shape(a):
    (x, sr), (n, form, pitch, rng, dur) = a
    import parselmouth; from parselmouth.praat import call
    s = parselmouth.Sound(x, sr); p = call(s, 'To Pitch', 0, 70, 400); med = call(p, 'Get quantile', 0, 0, .5, 'Hertz') or 110
    try: y = call(s, 'Change gender', 70, 400, form, pitch, rng, dur).values[0]
    except Exception: y = np.interp(np.arange(0, len(x), 1.6), np.arange(len(x)), x)
    if n == 'drachi': t = np.arange(len(y)) / sr; y = y * (1 + .22 * np.sin(2 * np.pi * 62 * t))
    e = np.convolve(np.abs(y), np.ones(200) / 200, 'same'); i = np.where(e > .012)[0]; y = y[max(0, i[0] - 300):i[-1] + 900] if len(i) else y; y = y / max(1e-3, np.abs(y).max()) * .92; f = min(200, len(y) // 4); y[-f:] *= np.linspace(1, 0, f)
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', 'treble=g=4:f=4000,acompressor=threshold=-16dB:ratio=3', '-ar', '24000', '-b:a', RATE, '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=(y * 32767).astype('<i2').tobytes(), capture_output=True, check=True); return r.stdout
if __name__ == '__main__':
    model, out = sys.argv[1:3]; texts = sorted({t for v in ALL.values() for t in v} | {t for o in OWN for v in o.values() for t in v})
    with Pool(2) as p:
        raw = dict(zip(texts, p.map(tts, [(model, t) for t in texts], chunksize=8)))
        for i, v in enumerate(V):
            items = [(k, t) for k, l in {**ALL, **OWN[i]}.items() for t in l]; mp = p.map(shape, [(raw[t], v) for k, t in items], chunksize=8); idx, blob = {}, b''
            for (k, t), m in zip(items, mp): idx.setdefault(k, []).append([len(blob), len(m), t]); blob += m
            h = json.dumps(idx, ensure_ascii=False).encode(); open(f'{out}/{v[0]}.bin', 'wb').write(struct.pack('<I', len(h)) + h + blob); print(v[0], len(items), 'Sätze', (len(h) + len(blob)) // 1024, 'KB')
