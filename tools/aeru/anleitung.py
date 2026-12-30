"""AERU – erzeugt guides/aeru.json (Handbuch, Ratgeber, Lösungsbuch aus den Leveldaten). Aufruf: python3 tools/aeru/anleitung.py"""
import json, subprocess, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
H=[
 {"t":"Worum es geht","p":["Morbel der Graumacher hat mit einem grauen Blitz alle Drachen der Sterneninseln in Kristall verwandelt, und seine Krümeldiebe stehlen die Dracheneier. Nur der kleinste Drache ist übrig: Aeru. Zusammen mit dem Glühwürmchen Funkel befreit er die Drachen, sammelt die verstreuten Edelsteine, holt die Eier zurück und besiegt Morbels Helfer.","Das Spiel ist ein 3D-Plattformer in drei Reichen: Sonnwiesen, Bernsteinhain und Wolkenzinnen. Jedes Reich hat eine Heimatwelt mit Portalen, zwei Abenteuer-Gebiete, eine Flugprüfung und einen Bosskampf."]},
 {"t":"Start und Menü","list":["Abenteuer beginnen: startet mit der Eröffnungsszene im Sonnhof.","Weiterspielen: lädt den letzten Ort mit allen gesammelten Dingen.","Einstellungen: Musik, Effekte, Grafikstufe, Kamera-Tempo, Kamera umkehren, Kamerawackeln, Vibration, Sprachausgabe, Mauszeiger fangen.","Steuerung: Übersicht für Tastatur, Controller und Touch.","Pause (Esc, Start oder ⏸): weiter, Reiseführer, Einstellungen, zurück zur Heimatwelt, zum Titelbild."]},
 {"t":"Steuerung – ein Bedienkonzept für alle Geräte","list":["Laufen: WASD oder Pfeile, linker Stick, auf dem Handy links auf den Bildschirm tippen und ziehen.","Springen: Leertaste, A/✕ oder Sprung. Gedrückt halten springt höher.","Gleiten: in der Luft noch einmal Sprung. Aeru segelt langsam abwärts.","Schweben: im Gleiten noch einmal Sprung. Ein kurzer Flügelschlag nach oben, einmal pro Sprung.","Feueratem: J, F oder Linksklick, B/◯ oder Feuer.","Ansturm: Umschalt, K oder Rechtsklick halten, X/▢ oder Ansturm halten. Aeru rennt mit den Hörnern voran.","Kopfstoß: in der Luft Ansturm drücken. Aeru stößt senkrecht hinunter.","Kamera: Maus, Q und E, rechter Stick, LB und RB, auf dem Handy rechts wischen. Sonst folgt sie Aeru von allein.","Funkel zeigt den Weg: R, Y/△ oder ✦ – Funkel fliegt kurz zum nächsten Edelstein.","Reiseführer: Tab oder M, Select oder 🗺."]},
 {"t":"Funkel und die Lebenskraft","p":["Funkel zeigt mit seiner Farbe, wie viel Aeru noch aushält: golden heißt volle Kraft, blau zwei Treffer, grün ein Treffer. Ist Funkel fort, macht der nächste Treffer Aeru müde, und es geht am letzten befreiten Drachen weiter.","Wollis und andere kleine Tiere lassen beim Anfeuern einen Lichtfalter frei. Funkel frisst ihn und wird eine Stufe heller."]},
 {"t":"Edelsteine","p":["Edelsteine liegen überall, stecken in Körben, Krügen und Truhen und fallen aus besiegten Gegnern. Sie fliegen von selbst zu Aeru, wenn er nah genug ist."],"list":["Rot = 1","Grün = 2","Blau = 5","Gold = 10","Violett = 25"]},
 {"t":"Kristalldrachen","p":["In jedem Gebiet stehen Drachen in Kristall. Lauf einfach gegen eine Statue: Der Kristall zerspringt, der Drache bedankt sich und verrät einen Tipp. Wo du zuletzt einen Drachen befreit hast, geht es nach einem Missgeschick weiter."]},
 {"t":"Krümeldiebe und Dracheneier","p":["Krümeldiebe laufen mit einem Drachenei im Sack auf festen Runden davon. Hol sie ein – am besten mit dem Ansturm – und triff sie mit Feuer oder Hörnern. Dann ist das Ei zurück. Ein Dieb, der entwischt, läuft weiter seine Runde."]},
 {"t":"Gegner","list":["Krawallkobold, Quaker, Wabbel, Ranknetzer, Flatterbeutel, Sturmkreischer: Feuer oder Ansturm.","Rempeleber: stürmen auf dich zu – ausweichen, dann zuschlagen.","Blechkäfer, Zangenritter, Schuppenwache, Kristallstachel, Grauschimmer: tragen Rüstung oder Glanz, Feuer prallt ab – nur der Ansturm hilft.","Rumpelriese, Steinbrummer, Knorzel, Frostbold: zu schwer zum Rammen – nur Feuer hilft.","Sporenspucker: stehen still und spucken Sporen – ausweichen und anfeuern."]},
 {"t":"Körbe, Krüge, Truhen","list":["Korb: Feuer oder Ansturm.","Krug: Ansturm.","Truhe: dreimal rammen.","Eisentruhe: nur mit dem Kopfstoß von oben."]},
 {"t":"Besondere Orte","list":["Leuchtende Pfeile auf dem Boden: mit dem Ansturm darüber laufen lädt den Superansturm. Er ist sehr schnell und bricht Eisentore.","Aufwinde (helle Säulen): im Gleiten hinein, sie tragen dich nach oben.","Pilzhüte: darauf springen wirft dich hoch.","Portale: in der Heimatwelt führen sie in die Gebiete, im Gebiet zurück. Das Bossportal öffnet sich erst mit genug befreiten Drachen."]},
 {"t":"Flugprüfungen","p":["In der Flugprüfung fliegt Aeru frei: Stick oder Tasten lenken, Sprung halten gibt Turbo, Feuer zündet Laternen an. Ziel: alle Ringe durchfliegen, alle Laternen anzünden und alle Wolkenschafe einsammeln, bevor die Zeit abläuft. Jeder vollständige Satz bringt 15 Sekunden dazu. Läuft die Zeit ab, beginnt ein neuer Versuch – gesammelte Edelsteine bleiben."]},
 {"t":"Bosse, Reiche und Fortschritt","p":["Jedes Reich hat einen Boss: Brams der Rammritter, die Knollenkönigin und zuletzt Morbel selbst. Das Bossportal öffnet sich mit 8, 9 und 10 befreiten Drachen des Reichs. Nach einem Bosssieg bringt Kapitänin Wimbel mit ihrem Luftschiff Aeru ins nächste Reich.","Der Fortschritt wird automatisch gespeichert, auch in der easygames-Cloud, wenn du angemeldet bist. Der Reiseführer zeigt für jedes Gebiet Edelsteine, Drachen und Eier."]},
]
R=[
 {"t":"Für den Einstieg","list":["Halte den Sprung immer gedrückt – fast jede Plattform ist so erreichbar.","Gleiten ist wichtiger als Springen: über Abgründen erst springen, dann sofort gleiten und am Ende kurz schweben.","Nutze ✦ (Funkel), wenn dir in einem Gebiet nur noch wenige Edelsteine fehlen."]},
 {"t":"Gegner richtig angehen","list":["Glänzt ein Gegner metallisch, nimm Anlauf mit dem Ansturm.","Große Gegner hältst du dir mit kurzen Feuerstößen vom Leib – sie sind langsam.","Fliegende Gegner tauchen ab: warte, bis sie tief sind, dann Feuer."]},
 {"t":"Diebe fangen","list":["Schneide dem Dieb den Weg ab: Seine Runde ist immer gleich.","Der Ansturm ist schneller als jeder Dieb, aber nicht so wendig wie das Laufen – richte dich vorher aus."]},
 {"t":"Flugprüfungen meistern","list":["Erst die Ringe in einer Runde abfliegen, dann die Laternen – Turbo nur auf langen Strecken.","Schafe ziehen kleine Kreise: flieg ihnen entgegen statt hinterher."]},
 {"t":"Häufige Fehler","list":["Eisentruhen anfeuern – nur der Kopfstoß öffnet sie.","Am Rand ohne Gleiten abspringen.","Den Ansturm gegen Wände halten – Aeru prallt ab und ist kurz benommen."]},
]
TIP={'sonnhof':'Erkunde den Burghof, die Mühle, die Trittsteine im Teich und den Garten; die Klippe erreichst du nur im Gleitflug vom Burghof oder vom Garten.',
'muehlhang':'Vom Weidenhang über die Mühlen zur Ruine. Der Pfeilstreifen bei den Mühlen lädt den Superansturm für das Eisentor der Ruine; dahinter liegt das Versteck. Den Gipfel erreichst du über den Kamm, von dort gleitest du ins Tal zur Burg.',
'glimmer':'Brücke für Brücke durch die Schlucht. Am großen Felsen in der Mitte geht es links hinauf zum Turm, rechts über die Brücke weiter. Vom hohen Felsen gleitest du zur Hochnadel, die Höhle liegt rechts hinter dem Start.',
'abendflug':'Ringe zuerst im großen Bogen, Laternen hängen über Mühle, Turm, Burg und Häusern.',
'brams':'Springe über seine Stampfwellen. Wenn er Anlauf nimmt, stell dich vor die Mauer und weiche im letzten Moment aus: Er kracht dagegen und ist benommen. Dann Feuer! Drei Treffer.',
'eichenrast':'Trittsteine im Teich führen zum Steg, vom Tor gleitest du zur Krone. Wimbel wartet am Hafen.',
'pilzmoor':'Die Pilzhüte sind Sprungbretter. Die Moorinsel erreichst du über den Hexenkreis oder im Gleitflug von der Anhöhe; der Turm liegt hinter den Trittsteinen beim Sumpf.',
'wurzelfeste':'Im Hof liegt der Pfeilstreifen: Superansturm laden und in den Keller zum Eisentor. Vom Wehrgang gleitest du zu den Wurzeln, von der Kammer zum Erker.',
'gluehflug':'Laternen an Mühle, Turm, Burg und Häusern zuerst, die Ringe fliegst du im Bogen um die Mitte.',
'knolle':'Weiche den Sporen aus. Wenn sie den Kopf in den Boden rammt (Stampfwelle überspringen), steckt sie fest: Feuer oder Ansturm. Drei Treffer.',
'zinnenhof':'Fall nicht in die Wolken. Brücken führen zu Hafen und Garten, Trittsteine vom Platz zum Hafen, die Spitze erreichst du im Gleitflug vom Tor.',
'frostgipfel':'Über Senke und Pass zur Eishalle, dann über die Hängebrücke zum Gipfel und weiter zur Eiskrone. Der Hort liegt im Gleitflug vom Grat.',
'sternwarte':'Brücken zum Forum, von dort zur Bibliothek und Kuppel. Den Turm erreichst du im Gleitflug oder über den Sternengarten; die schwebenden Steine ab der Kuppel führen ebenfalls hin.',
'sturmflug':'Höher fliegen als im Abendflug: alles liegt über den Wolken. Die Schafe drehen weite Kreise.',
'morbel':'Morbel schwebt über einer der vier Säulen und schießt Blitze. Wenn er landet und seine Laterne lädt, steht er still: hin und Feuer oder Ansturm. Vier Treffer, dann folgt das Ende.'}
data=json.loads(subprocess.check_output(['node','-e',"import('./aeru/js/levels.js').then(m=>{const o={};for(const [id,L] of Object.entries(m.LEVELS))o[id]={name:L.name,kind:L.kind,dr:(L.dragons||[]).map(d=>d.n),rw:L.reward?L.reward.n:null,eggs:(L.thieves||[]).map(t=>t.name),ports:(L.portals||[]).map(p=>p.name),time:L.time||0};o._o=m.ORDER;o._r=m.REALMS;console.log(JSON.stringify(o))})"]).decode())
L=[]
for r in data['_r']:
  for id in data['_o'][str(r['id'])]:
    d=data[id]; lst=[]
    if d['kind']=='hub': lst.append('Portale: '+', '.join(d['ports'])+'.')
    if d['dr']: lst.append('Drachen: '+', '.join(d['dr'])+'.')
    if d['rw']: lst.append(('Nach dem Sieg: ' if d['kind']=='boss' else 'Belohnung: ')+d['rw']+'.')
    if d['eggs']: lst.append('Eier: '+', '.join(d['eggs'])+'.')
    if d['time']: lst.append(f"Zeit: {d['time']} Sekunden, je 8 Ringe, Laternen und Wolkenschafe.")
    s={"t":f"{r['name']}: {d['name']}","p":[TIP[id]]}
    if lst: s["list"]=lst
    L.append(s)
L.append({"t":"Freischaltungen und Ende","list":["Sonnwiesen: 8 Drachen öffnen Brams’ Turnierplatz. Sieg → Kapitänin Wimbel fliegt nach Bernsteinhain.","Bernsteinhain: 9 Drachen öffnen die Knollenkuhle. Sieg → Flug in die Wolkenzinnen.","Wolkenzinnen: 10 Drachen öffnen die Graue Zitadelle. Sieg über Morbel → Abspann. Danach kannst du weiter alles sammeln."]})
F=[{"q":"Wie öffne ich eine Eisentruhe?","a":"Spring hoch und drück in der Luft Ansturm – nur der Kopfstoß öffnet sie."},{"q":"Warum prallt mein Feuer ab?","a":"Gepanzerte Gegner muss man rammen. Große Gegner dagegen nur anfeuern."},{"q":"Wie komme ich ins nächste Reich?","a":"Besiege den Boss des Reichs und sprich dann mit Kapitänin Wimbel am Hafen."},{"q":"Das Bossportal ist zu – was nun?","a":"Befreie mehr Drachen in den Gebieten dieses Reichs. Die Zahl steht am Portal."},{"q":"Geht mein Fortschritt verloren?","a":"Nein, er wird laufend gespeichert, mit Anmeldung auch in der Cloud."},{"q":"Kann ich mit Controller oder auf dem Fernseher spielen?","a":"Ja, alles geht mit Controller, Tastatur, Maus oder Touch – auch die Menüs."}]
json.dump({"id":"aeru","handbuch":H,"ratgeber":R,"loesung":L,"faq":F},open('guides/aeru.json','w'),ensure_ascii=False,indent=1)
print('guides/aeru.json', len(L), 'Lösungsabschnitte')
