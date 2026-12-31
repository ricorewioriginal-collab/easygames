#!/usr/bin/env python3
"""Zweiter Sprachsatz: Spaziergang, Gedächtnis, Tricks, Wünsche. Zwei Stimmlagen für vier Tiere (Tempo passt sie an), wird bei Bedarf geladen.
Aufruf: python voices2.py <modell.onnx> <Ausgabeordner>. Fragen und Antworten kommen aus mimori/mind.js."""
import sys, json, struct, subprocess, os
from multiprocessing import Pool
import voices
T = {
 'gassi': ['Gassi! Gassi! Gassi!', 'Endlich frische Luft!'], 'w_park': ['Im Park riecht es nach Abenteuer!'], 'w_wald': ['Huch, ist das dunkel hier. Halt meine Pfote!'], 'w_strand': ['Sand zwischen den Zehen! Herrlich!'], 'w_dorf': ['Ui, hier wohnen ja Leute!'],
 'fund': ['Guck mal! Ich hab was gefunden!', 'Meins! Also, unseres!'], 'schnueffel': ['Schnüff, schnüff. Hier war ein Dackel.'], 'pfuetze': ['Platsch! Noch mal!'], 'sauberbleib': ['Igitt. Nasse Füße!'], 'freundneu': ['Hallo du! Wollen wir Freunde sein?'], 'freundalt': ['Dich kenne ich doch!'],
 'stock': ['Wirf! Wirf! Wirf!', 'Ich hole ihn! Ich hole ihn!'], 'bank': ['Setz dich zu mir. Ich mag dich was fragen.'], 'eis': ['Eis! Mit Sahne! Und Streuseln!'], 'tier': ['Oh, wie süß! Fast so süß wie ich!'], 'buddel': ['Hier liegt bestimmt ein Schatz!'], 'falter': ['Psst! Nicht bewegen!'],
 'versteck': ['Such mich! Du findest mich nie!'], 'gefunden': ['Menno! Woher wusstest du das?'], 'nichtgef': ['Haha! Hier bin ich doch!'], 'echo': ['Haaallooo!'], 'brunnen': ['Ich wünsche mir, dass du morgen wiederkommst.'], 'burg': ['Eine Burg! Hier wohne ich ab jetzt!'],
 'heim': ['Das war schön. Gehen wir morgen wieder?', 'Meine Füße qualmen. Ab aufs Sofa!'], 'kreuzung': ['Links oder rechts? Du darfst entscheiden!'], 'warte': ['Kommst du? Ich warte.'],
 'frage': ['Darf ich dich mal was fragen?', 'Du, ich bin neugierig!'], 'q_name': ['Wie heißt du eigentlich?'], 'q_bday': ['Wann hast du Geburtstag?'], 'merke': ['Das merke ich mir!', 'Gespeichert! In meinem Kuschelgehirn!'],
 'lang': ['Da bist du ja! Ich habe dich so vermisst!', 'Du warst lange weg. Ich habe die Tage gezählt!'], 'wieder': ['Schon wieder da? Du kannst nicht ohne mich!'], 'bday': ['Alles Gute zum Geburtstag! Heute wird getanzt!'], 'spaet': ['So spät noch wach? Dann bleibe ich auch auf.'], 'frueh': ['So früh? Der Wecker schläft ja noch!'], 'abend': ['Schön, dass du abends immer zu mir kommst.'],
 't_cuddle': ['Kuscheln wir? Du kannst das so gut.'], 't_play': ['Spielen! Spielen! Mit dir macht alles Spaß!'], 't_feed': ['Bei dir schmeckt es immer am besten.'], 't_wash': ['Ich dufte wieder herrlich. Dank dir!'], 't_walk': ['Gehen wir raus? Ich kenne da einen Weg!'], 't_talk': ['Erzähl mir was! Ich höre dir so gern zu.'], 't_trick': ['Soll ich dir einen Trick zeigen?'], 'weissnoch': ['Weißt du noch, unser Spaziergang? Das war schön.'],
 'trick': ['Pass auf! Ich kann das!'], 'trickja': ['Geschafft! Hast du das gesehen?'], 'trickup': ['Ups. Das war ein anderer Trick.'], 'brav': ['Lob mich! Noch mehr!', 'Ich bin ein Naturtalent!'],
 'wu_petted': ['Ich wünsche mir eine Runde Kuscheln!'], 'wu_danced': ['Tanz mit mir! Bitte!'], 'wu_walks': ['Ich will raus! Gehen wir spazieren?'], 'wu_games': ['Spielst du was mit mir?'], 'wu_tickled': ['Kitzel mich! Trau dich!'], 'wu_fed': ['Ich hätte jetzt gern was Leckeres.'], 'wu_washed': ['Ich will in die Badewanne! Mit viel Schaum!'], 'wu_trained': ['Bring mir einen Trick bei!'], 'wu_photos': ['Mach mal ein Foto von mir! Von der schönen Seite!'],
 'wunschok': ['Wunsch erfüllt! Du bist super!', 'Du kannst ja Gedanken lesen!'],
}
q = json.loads(subprocess.check_output(['node', '-e', "process.stdout.write(JSON.stringify(require(process.argv[1]).questions))", os.path.abspath(os.path.join(os.path.dirname(__file__), '../../mimori/mind.js'))]))
for k, v in q.items():
    T['q_' + k] = [v[2]]; T['r_' + k] = [v[3]]
    for o, w in v[4].items(): T[f'o_{k}_{o}'] = [w[1] + '.']
V = [('hoch', 1.29, 305, 1.5, .84), ('tief', 1.135, 200, 1.6, .97)]
if __name__ == '__main__':
    model, out = sys.argv[1:3]; voices.RATE = '36k'; items = [(k, t) for k, l in T.items() for t in l]; texts = sorted({t for _, t in items})
    with Pool(4) as p:
        raw = dict(zip(texts, p.map(voices.tts, [(model, t) for t in texts], chunksize=6)))
        for v in V:
            mp = p.map(voices.shape, [(raw[t], v) for _, t in items], chunksize=6); idx, blob = {}, b''
            for (k, t), m in zip(items, mp): idx.setdefault(k, []).append([len(blob), len(m), t]); blob += m
            h = json.dumps(idx, ensure_ascii=False).encode(); open(f'{out}/{v[0]}.bin', 'wb').write(struct.pack('<I', len(h)) + h + blob); print(v[0], len(items), 'Sätze', (len(h) + len(blob)) // 1024, 'KB')
