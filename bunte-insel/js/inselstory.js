'use strict';
/* Bunte Insel – Inselgeschichten 📜: jede Welt erzählt eine kleine eigene Geschichte in Akten (inspiriert von ihrem Vorbild, aber mit eigenen Figuren und Namen).
   Ein Erzähler/eine Figur der Welt spricht beim Betreten den Auftrag, die Ziele sind echte Aufgaben der Welt (Sticker). Schon Geschafftes zählt rückwirkend (Freie Welt wie Story-Modus).
   Das Aufgaben-Buch (📋) zeigt „📜 Inselgeschichten“, oben im Aufgaben-Chip steht der nächste Akt, sobald man auf der Insel ist. Fertig = Sticker + Sterne.
   NEUE WELT? Hier einen Eintrag ergänzen (key = BI.<KEY>, goal = Sticker-IDs aus js/kids.js) und den Abschluss-Sticker 'geschichte_<key>' in kids.js anlegen (siehe docs/NEUE-INHALTE.md). */
BI.INSELSTORY = [
  { key: 'HUEPF', icon: '🍄', npc: 'Pia', title: 'Der Sonnenstern', acts: [
    { text: 'Willkommen im Hüpfland! Felsenkönig Brocko hat unseren Sonnenstern in seine Burg geholt – seitdem ist hier alles ein bisschen grau. Lern erst die Insel kennen: Am Stall wartet Dino Tupfi auf dich!', hint: 'Reite auf Dino Tupfi (Dino-Stall)', goal: ['huepf_dino'], done: 'Tupfi hüpft vor Freude im Kreis!' },
    { text: 'Die bunten Röhren bringen dich blitzschnell über die Insel, und überall schweben Sternblöcke. Stoß sie von unten an!', hint: 'Reise durch eine Röhre und stoß alle Sternblöcke an', goal: ['huepf_roehre', 'huepf_bloecke'], done: 'Alle Sternblöcke leuchten – die Insel wird wieder bunter!' },
    { text: 'Flitzefuchs Ferdi fordert dich zum Kart-Rennen heraus! Und im Automaten am Platz wartet das Hüpf-Abenteuer bis zur Burg.', hint: 'Fahr ein Kart-Rennen und schaffe das Hüpf-Abenteuer', goal: ['huepf_kart', 'huepf_level'], done: 'Schnell und geschickt – du bist bereit für die Burg!' },
    { text: 'Jetzt die Mutprobe: Brocko ist gar nicht böse, nur grummelig. Drück seine drei Kitzel-Knöpfe und weich den rollenden Kieseln aus!', hint: 'Kitzle Felsenkönig Brocko in seiner Burg durch', goal: ['huepf_brocko'], done: 'Brocko lacht und gibt den Sonnenstern zurück!' }
  ], end: 'Die Sonne strahlt wieder über dem Hüpfland – Pia, Pelle, Ferdi und sogar Brocko feiern dich als Hüpf-Held!' },
  { key: 'RAETSEL', icon: '🗿', npc: 'Kapselmeisterin Pim', title: 'Die Prüfung der Uralten', acts: [
    { text: 'Willkommen, Held! Die Uralten schliefen tief – jetzt erwacht die schwebende Festung am Himmel. Nur wer die Prüfung im Turm besteht, darf sie betreten. Geh zum Prüfungsturm!', hint: 'Schaffe alle Rätsel im Prüfungsturm (Block, Pfeil, Bombe, Enterhaken)', goal: ['turm_s'], done: 'Der Turm ist bezwungen – das Siegel der Uralten bricht!' },
    { text: 'Du brauchst Verbündete: Am Kapsel-Schrein wartet ein Ei, und der Schmied macht dein Schwert stark.', hint: 'Wähle am Kapsel-Schrein ein Ei und schmiede ein Silberschwert', goal: ['kapsel', 'schmied'], done: 'Ein Kapselmonster an deiner Seite und ein scharfes Schwert – gut gerüstet!' },
    { text: 'Tief unter dem Dorf liegt die Uralte Höhle. Dort erzählen die Steine von Titan Kron.', hint: 'Steige in die Uralte Höhle hinab', goal: ['hoehle'], done: 'Du hast die Höhle erforscht und weißt nun, wo Titan Kron haust.' },
    { text: 'Titan Kron wartet auf der Wald-Insel! Nimm dein Kapselmonster mit und besiege ihn.', hint: 'Besiege Titan Kron auf der Wald-Insel', goal: ['titan'], done: 'Titan Kron ist besiegt – die Insel ist gerettet!' }
  ], end: 'Die Uralten verneigen sich: Du bist der Held der Rätsel-Insel!' },
  { key: 'SCHLUESSEL', icon: '🗝️', npc: 'Lichtwanderer Lio', title: 'Das Licht der Schlüssel', acts: [
    { text: 'Das Schlüsselreich versinkt im Schatten! Dunkelwichtel löschen die Laternen. Nur der Lichtschlüssel kann sie wieder entzünden.', hint: 'Zünde 12 Laternen mit dem Lichtschlüssel an', goal: ['laternen'], done: 'Die Laternen leuchten – die Dunkelwichtel weichen zurück!' },
    { text: 'Die Ringstraße und der Himmel gehören dem Licht. Sammle die Sterne und flieg mit dem Schlüsselschwert-Mobil.', hint: 'Sammle alle Sterne der Ringstraße und flieg mit dem Schlüsselschwert-Mobil', goal: ['rundfahrt', 'mobil_s'], done: 'Die ganze Insel strahlt wieder!' },
    { text: 'Fünf Schlüssellöcher hüten das Tor der Herzen. Öffne sie alle!', hint: 'Öffne das Tor der Herzen im Schlüsselreich', goal: ['herzentor'], done: 'Das Tor der Herzen steht offen – Feuerwerk!' },
    { text: 'Doch auf der Wald-Insel lauert noch der Dunkelriese. Nur der Schlüsselträger kann ihn besiegen.', hint: 'Besiege den Dunkelriesen auf der Wald-Insel', goal: ['schluesseltraeger'], done: 'Der Dunkelriese ist besiegt!' },
    { text: 'Hinter dem Schlüsselreich liegt die Wunsch-Insel. Geh über die Holzbrücke im Westen und sammle drei Wunschfrüchte – dann zeigt der große Baum ein geheimes Zeichen.', hint: 'Besuche die Wunsch-Insel, finde 3 Wunschfrüchte und das geheime Zeichen am Baum', goal: [{ log: 'wunsch', row: 0 }, { log: 'wunsch', row: 1 }, { log: 'wunsch', row: 2 }], done: 'Das Zeichen ist entdeckt!' },
    { text: 'In der Schlucht schläft ein Licht, und am Strand wartet ein Floß, das noch gebaut werden muss!', hint: 'Öffne das Tor in der Schlucht, bau das Floß und mach die Probefahrt', goal: [{ log: 'wunsch', row: 3 }, { log: 'wunsch', row: 5 }, { log: 'wunsch', row: 6 }], done: 'Das Floß schwimmt!' },
    { text: 'Die Insel hat Geheimnisse in der Höhe: Klettere auf den Aussichtsturm und finde die drei Truhen.', hint: 'Besteige den Aussichtsturm und öffne 3 Truhen', goal: [{ log: 'wunsch', row: 7 }, { log: 'wunsch', row: 8 }], done: 'Alle Truhen gefunden!' },
    { text: 'Der Abend kommt … Schau dir den Sonnenuntergang an der Hängematte an – und halte durch, wenn die Dunkelheit einbricht!', hint: 'Überstehe den Einbruch der Dunkelheit (40 Sekunden)', goal: [{ log: 'wunsch', row: 9 }], done: 'Die Dunkelheit weicht!' },
    { text: 'Aus dem dunklen Portal erwacht die Schattenarena. Besiege die Schattenwesen und den Schatten-Riesen Umbra!', hint: 'Gewinne 3 Runden in der Schattenarena und besiege Umbra', goal: [{ log: 'wunsch', row: 10 }, { log: 'wunsch', row: 11 }], done: 'Umbra ist besiegt!' }
  ], extra: 'WUNSCH', end: 'Lio lächelt: Du bist der wahre Schlüsselträger – und der Held der Wunsch-Insel!' },
  { key: 'SCHWAMM', icon: '🧽', npc: 'Schwammi', title: 'Das Geheimrezept der Knusper-Krabbe', acts: [
    { text: 'Hihi, willkommen in der Bucht! Das Geheimrezept der Knusper-Krabbe ist verschwunden – und alle haben Hunger. Probier erst mal die Gerichte, dann ermitteln wir!', hint: 'Iss drei verschiedene Gerichte in der Knusper-Krabbe', goal: ['stammgast'], done: 'Lecker! Du hast jetzt eine Nase für das Rezept.' },
    { text: 'Im Quallenfeld und bei Sunny in der Luftkuppel gibt es Hinweise. Sei flink und stark!', hint: 'Fang 15 Quallen und übe zehnmal Karate bei Sunny', goal: ['qualler', 'karate_s'], done: 'Flink gefangen, fleißig geübt – die Spur ist heiß!' },
    { text: 'Der winzige Plankto steckt dahinter – mit einem Riesen-Roboter! Hol dir das Rezept zurück!', hint: 'Besiege Planktos Riesen-Roboter auf der Wald-Insel', goal: ['plankton'], done: 'Planktos Roboter ist Geschichte – das Rezept ist zurück!' }
  ], end: 'Die Krabbe feiert dich: Held der Bucht!' },
  { key: 'MAERCHEN', icon: '🎠', npc: 'Fee Glimmer', title: 'Das verlorene Märchenbuch', acts: [
    { text: 'Oh, wie gut, dass du da bist! Das große Märchenbuch hat seine Seiten verloren – und mit ihnen die Magie. Fahr erst mal Karussell und Schwanenboot, dann kehrt der Zauber zurück!', hint: 'Fahr mit dem Märchen-Karussell und dem Schwanenboot', goal: ['karussell', 'schwan'], done: 'Funken sprühen – die ersten Seiten leuchten!' },
    { text: 'Weiter geht’s: Rutsch vom Frostgipfel und lauf beim Umzug mit.', hint: 'Rutsch vom Frostgipfel und lauf beim Märchen-Umzug mit', goal: ['eisrutsche', 'umzug'], done: 'Mehr Seiten sind gefunden!' },
    { text: 'Die letzten Seiten stecken im Stempelheft und in der Schloss-Show.', hint: 'Fülle das Stempelheft und starte die Schloss-Show', goal: ['stempel', 'schlossshow'], done: 'Alle Seiten sind zurück!' }
  ], end: 'Das Märchenbuch strahlt – und du stehst jetzt darin!' },
  { key: 'PARK', icon: '🎡', npc: 'Parkchef Bruno', title: 'Der Traumpark', acts: [
    { text: 'Willkommen im Freizeitpark! Er ist noch ein bisschen leer. Probier eine Attraktion aus – dann bauen wir ihn gemeinsam aus!', hint: 'Fahr eine Attraktion im Freizeitpark', goal: ['park'], done: 'Hui! Der Park hat Gäste!' },
    { text: 'Geh ins Park-Büro am Eingang: Baue etwas und schließe eine Park-Mission ab.', hint: 'Baue etwas im Park und schließe eine Park-Mission ab', goal: ['tybuild', 'tymis'], done: 'Dein Park wächst!' },
    { text: 'Jetzt der große Schritt: 3 Sterne Parkbewertung und alle Missionen!', hint: 'Erreiche 3 Sterne Parkbewertung und schaffe alle Park-Missionen', goal: ['tystar', 'tydir'], done: 'Der Traumpark ist perfekt!' }
  ], end: 'Bruno jubelt: Du bist Parkdirektor!' },
  { key: 'BAULAND', icon: '🧱', npc: 'Baumeisterin Berta', title: 'Die Stadt aus Blöcken', acts: [
    { text: 'Hier gehört alles dir: Block für Block entsteht deine Welt! Bau dein erstes Teil.', hint: 'Bau ein Teil (Bauen-Knopf 🧱)', goal: ['build'], done: 'Der erste Block sitzt!' },
    { text: 'Jetzt ein richtiger Parcours – bau ihn und schaffe ihn selbst!', hint: 'Schaffe deinen selbst gebauten Parcours', goal: ['parcours'], done: 'Dein Parcours ist geschafft!' }
  ], end: 'Berta staunt: Meisterbaumeister!' },
  { key: 'CITY', icon: '🏙️', npc: 'Stadtführerin Luna', title: 'Die Lichter der Großstadt', acts: [
    { text: 'Willkommen in der Stadt, die niemals schläft! Hier kennt fast jeder jeden. Lerne ein paar Stadtbewohner kennen: tippe auf sie und sag Hallo!', hint: 'Sprich mit 3 Stadtbewohnern der Stadtinsel', goal: [{ talk: 'CITY', n: 3 }], done: 'Die ersten Freunde in der Großstadt!' },
    { text: 'Die Ampeln der Stadt spinnen und der Verkehr steht still! Am Spielautomaten der Stadt kannst du den Verkehr ordnen.', hint: 'Spiele das Ampel-Spiel am Spielautomaten der Stadtinsel', goal: [{ flag: 'ampel' }], done: 'Der Verkehr fließt wieder!' },
    { text: 'Jetzt kennst du die Straßen. Zeig, dass die ganze Stadt dein Zuhause ist – sag allen Hallo!', hint: 'Sprich mit 8 Stadtbewohnern der Stadtinsel', goal: [{ talk: 'CITY', n: 8 }], done: 'Die ganze Stadt kennt dich!' }
  ], end: 'Luna jubelt: Du bist Ehren-Stadtkind – die Lichter leuchten für dich!' },
  { key: 'PUPS', icon: '🐶', npc: 'Bürgermeister Berti', title: 'Die große Fellretter-Parade', acts: [
    { text: 'Ein Notruf! Die Fellretter helfen überall, wo Not am Pfötchen ist. Nimm an der Einsatz-Tafel deinen ersten Einsatz an und schließe ihn ab!', hint: 'Schließe 1 Einsatz an der Einsatz-Tafel ab', goal: [{ einsatz: 1 }], done: 'Erster Einsatz geschafft – ein echter Fellretter!' },
    { text: 'Es gibt viel zu tun in der Bucht! Drei Einsätze, dann gehörst du zum Team.', hint: 'Schließe 3 Einsätze ab', goal: [{ einsatz: 3 }], done: 'Das Team ist stolz auf dich!' },
    { text: 'Die große Parade wartet auf alle Helden. Schaffe alle Einsätze, dann bekommst du die goldene Medaille!', hint: 'Schaffe alle Fellretter-Einsätze (Medaille)', goal: [{ medal: 1 }], done: 'Alle Einsätze geschafft – goldene Medaille!' }
  ], end: 'Berti ruft: Hurra für den Fellretter-Helden – Parade für dich!' },
  { key: 'RAINBOW', icon: '🌈', npc: 'Regenbogen-Romy', title: 'Jeder gehört dazu', acts: [
    { text: 'Hallo und willkommen! Auf unserer Regenbogeninsel ist jeder anders – und jeder gehört dazu. Lerne drei von uns kennen, jeder hat etwas Eigenes zu erzählen.', hint: 'Sprich mit 3 Bewohnern der Regenbogeninsel', goal: [{ talk: 'RAINBOW', n: 3 }], done: 'Neue Freunde – jeder ist besonders!' },
    { text: 'Gemeinsam macht alles mehr Spaß! Komm zum großen Regenbogen auf der Plaza und teile deine Freude mit allen.', hint: 'Teile Freude am großen Regenbogen der Plaza (Aktionstaste direkt am Regenbogen)', goal: [{ flag: 'rb_share' }], done: 'Die Plaza tanzt mit dir!' },
    { text: 'Jetzt fehlt nur noch, dass du alle kennst. Sag Hallo – dann wird die Plaza ganz bunt!', hint: 'Sprich mit 8 Bewohnern der Regenbogeninsel', goal: [{ talk: 'RAINBOW', n: 8 }], done: 'Alle Farben sind beisammen!' }
  ], end: 'Romy strahlt: Hier gehört jeder dazu – auch du!' },
  { key: 'DAMPF', icon: '🚢', npc: 'Käpt’n Muschel', title: 'Das Orchester der Farben', acts: [
    { text: 'Ahoi! Der Hafen ist ganz grau geworden – die Farbe ist weg! Öffne die sechs Farbeimer und bring die Farbe zurück.', hint: 'Öffne alle 6 Farbeimer im Dampfer-Hafen', goal: [{ log: 'dampf', row: 0 }], done: 'Der Hafen ist wieder bunt!' },
    { text: 'Jetzt fehlt die Musik! Spiel die Instrumente des Dampfer-Orchesters und finde die verlorenen Noten.', hint: 'Spiele alle 6 Instrumente und finde alle 8 Noten', goal: [{ log: 'dampf', row: 1 }, { log: 'dampf', row: 2 }], done: 'Das Orchester spielt wieder!' },
    { text: 'Zum großen Finale zeigen wir einen Stummfilm im Freiluftkino. Setz dich und schau zu!', hint: 'Sieh dir einen Stummfilm im Freiluftkino an', goal: [{ log: 'dampf', row: 3 }], done: 'Bravo – Vorhang zu, Applaus!' }
  ], end: 'Käpt’n Muschel pfeift: Ehren-Matrose des Dampfer-Hafens!' },
  { key: 'DRACHEN', icon: '🐉', npc: 'Drachenwächterin Brisa', title: 'Zündels Himmelsflug', acts: [
    { text: 'Die Drachenhöhen sind dunkel und kalt. Zündel, der kleine Drache, braucht deine Hilfe: Zünde alle sechs Fackeln an!', hint: 'Zünde alle 6 Fackeln an (Zündel hilft)', goal: [{ log: 'drachen', row: 0 }], done: 'Die Höhlen leuchten warm!' },
    { text: 'Gefangene Kristall-Freunde warten auf dich, und im Aufwind warten die Flugringe!', hint: 'Befreie alle 6 Kristall-Freunde und fliege durch alle 8 Flugringe', goal: [{ log: 'drachen', row: 1 }, { log: 'drachen', row: 2 }], done: 'Alle frei und alle Ringe geflogen!' },
    { text: 'Jetzt ist Zündel bereit für den Himmelsflug: Öffne das Himmelstor!', hint: 'Öffne das Himmelstor und spiele „Drachenflug“', goal: [{ log: 'drachen', row: 4 }], done: 'Zündel fliegt hoch hinaus!' }
  ], end: 'Brisa lächelt: Du bist Drachenfreund fürs Leben!' },
  { key: 'FUSSBALL', icon: '⚽', npc: 'Trainerin Lena', title: 'Der goldene Pokal', acts: [
    { text: 'Willkommen in der Arena! Jede Meisterin hat mal klein angefangen. Schieß deinen ersten Ball!', hint: 'Schieß einmal richtig (Knopf am Ball)', goal: [{ log: 'fussball', row: 0 }], done: 'Der erste Schuss sitzt!' },
    { text: 'Gut so! Jetzt zeig, dass du treffen kannst: fünf Tore!', hint: 'Schieße 5 Tore', goal: [{ log: 'fussball', row: 1 }], done: 'Fünf Tore – du hast den Dreh raus!' },
    { text: 'Fehlt nur noch Ausdauer! Schaffe 25 Tore.', hint: 'Schieße 25 Tore', goal: [{ log: 'fussball', row: 2 }], done: '25 Tore – Wahnsinn!' },
    { text: 'Das Turnier wartet! Gewinne den goldenen Pokal!', hint: 'Gewinne das Fußball-Turnier', goal: ['cupwin'], done: 'Pokalsieger!' }
  ], end: 'Lena hebt den Pokal: Du bist die Meisterin der Arena!' },
  { key: 'ZOTIK', icon: '🦊', npc: 'Mira', title: 'Der erste Riss', acts: [
    { text: 'Zotik! Hörst du das Summen im Boden? Komm nach Lunaris und sprich mit mir am Kristallbrunnen – dann geht es los.', hint: 'Besuche Lunaris und sprich mit Mira am Kristallbrunnen', goal: [{ log: 'zotik', row: 0 }, { log: 'zotik', row: 1 }], done: 'Mira vertraut dir!' },
    { text: 'Ich brauche drei Mondkräuter aus dem Mondwald. Und im Wald schwirren verängstigte Riftlinge – beruhige sie mit deinem Licht!', hint: 'Sammle 3 Mondkräuter und beruhige 5 Riftlinge im Mondwald', goal: [{ log: 'zotik', row: 2 }, { log: 'zotik', row: 3 }], done: 'Der Mondwald ist ruhig!' },
    { text: 'Professorium hat das Summen gemessen. Besuch ihn in der Werkstatt und öffne das Mondtor – dahinter wartet der Mondwolf am Risstor.', hint: 'Öffne das Mondtor (Vollmond 🌕) und beruhige den Mondwolf', goal: [{ log: 'zotik', row: 4 }, { log: 'zotik', row: 5 }], done: 'Der Mondwolf ist dein Freund!' },
    { text: 'Erzähl mir, was am Risstor geschehen ist!', hint: 'Berichte Mira am Kristallbrunnen', goal: [{ log: 'zotik', row: 6 }], done: 'Die Weltentore sind offen!' }
  ], end: 'Mira lächelt: Du hörst die Welten, Zotik – jetzt sind sie alle verbunden!' },
  { key: 'RADIO', icon: '📻', npc: 'Funkmeisterin Frida', title: 'Die dreizehn Sender', acts: [
    { text: 'Hörst du das Rauschen? Die Funkwelle hat 13 Sender! Schalte am Platz ein Radio ein und hör 20 Sekunden zu.', hint: 'Höre einen Sender (Radio am Platz, 20 Sekunden zuhören)', goal: [{ log: 'radio', row: 1 }], done: 'Dein erster Sender!' },
    { text: 'Das Visual Radio zeigt die Musik als Bilder. Schau es dir an einem Bildschirm an!', hint: 'Sieh dir das Visual Radio an einem Bildschirm an', goal: [{ log: 'radio', row: 3 }], done: 'Musik zum Sehen!' },
    { text: 'Jetzt der große Empfang: alle 13 Sender!', hint: 'Höre alle 13 Sender', goal: [{ log: 'radio', row: 2 }], done: 'Alle Sender empfangen!' }
  ], end: 'Frida dreht auf: Du bist Funkmeister!' },
  { key: 'ATLANTIS', icon: '🔱', npc: 'Orakel Okeana', title: 'Das Herz von Atlantis', acts: [
    { text: 'Willkommen in der versunkenen Stadt! Die Hologramme erzählen ihre Geschichte – schau sie dir an.', hint: 'Sieh dir alle 5 Hologramme im Archiv an', goal: [{ log: 'atlantis', row: 1 }], done: 'Du kennst die Geschichte von Atlantis!' },
    { text: 'Das Herz von Atlantis schlägt auf dem Stufenberg. Steig hinauf und berühre es – und lass die Kristall-Harfe klingen!', hint: 'Berühre das Herz auf dem Stufenberg und spiele die Kristall-Harfe', goal: [{ log: 'atlantis', row: 2 }, { log: 'atlantis', row: 3 }], done: 'Das Herz schlägt wieder!' },
    { text: 'Zum Schluss: Schwerelos hüpfen und mit dem Aqua-Gleiter fahren!', hint: 'Hüpfe in die Schwerelos-Halle und fahre mit einem Aqua-Gleiter', goal: [{ log: 'atlantis', row: 4 }, { log: 'atlantis', row: 5 }], done: 'Du schwebst durch Atlantis!' }
  ], end: 'Okeana flüstert: Atlantis hat einen neuen Hüter!' },
  { key: 'TASCHI', icon: '🌀', npc: 'Professor Ulme', title: 'Das Portal der Taschis', acts: [
    { text: 'Willkommen in Taschi-Land! Die Taschis sind umgezogen – in eine eigene, viel größere Welt. Komm zu mir an die Arena, ich erkläre dir alles!', hint: 'Sprich mit Professor Ulme an der Arena', goal: [{ log: 'taschi', row: 0 }], done: 'Jetzt weißt du, wohin die Taschis gezogen sind!' },
    { text: 'Meine Statue auf dem Platz hält die allererste Taschi-Kapsel. Schau sie dir an – und dann such das Portal in der Arena!', hint: 'Sieh dir die Statue an und finde das Portal in der Arena', goal: [{ log: 'taschi', row: 1 }, { log: 'taschi', row: 2 }], done: 'Das Portal leuchtet für dich!' },
    { text: 'Trau dich: Geh durchs Portal! Dein Inselspiel wird gespeichert, und mit „Zurück“ kommst du jederzeit wieder.', hint: 'Reise durchs Portal ins Taschi-Spiel', goal: [{ log: 'taschi', row: 3 }], done: 'Willkommen zurück, Portal-Reisender!' }
  ], end: 'Professor Ulme lacht: Die Taschis freuen sich auf jeden Besuch von dir!' },
  { key: 'PRISMA', icon: '🌀', npc: 'Nuri', title: 'Die drei Lichtsignale', acts: [
    { text: 'Willkommen im Prisma-Archipel! Drei Bereiche haben ihr Signal verloren. Nuri zeigt dir den Ki-Garten.', hint: 'Löse die Lichtfolge im Ki-Garten', goal: ['prisma_ki'], done: 'Das erste Signal leuchtet wieder!' },
    { text: 'In der Runen-Arena warten leuchtende Zeichen. Lies den Hinweis und tippe die drei Symbole in der richtigen Reihenfolge.', hint: 'Löse das Zeichenrätsel in der Runen-Arena', goal: ['prisma_runen'], done: 'Die Runen-Arena ist wieder aktiv!' },
    { text: 'Im Datenhain sind die Wegweiser durcheinander. Stelle die Lichtfolge wieder her.', hint: 'Repariere die Signalfolge im Datenhain', goal: ['prisma_daten'], done: 'Alle drei Signale verbinden die Insel – gut gemacht!' },
    { text: 'Meister Wolkenbart erzählt von sieben Sternkugeln. Finde sie auf dem Archipel und bring sie zum Altar im Ki-Garten.', hint: 'Sammle 7 Sternkugeln und rufe den Lichtdrachen', goal: ['prisma_drache'], done: 'Der Lichtdrache hat deinen Wunsch erfüllt!' },
    { text: 'Duellmeisterin Kaia wartet im Duell-Stadion. Stell dich aufs blaue Podest und gewinne ein Runen-Duell!', hint: 'Gewinne ein Runen-Duell gegen Kaia', goal: ['prisma_duell'], done: 'Kaia verbeugt sich: Was für ein Duell!' },
    { text: 'Pixa hat ein Partner-Ei gefunden. Nimm es im Datenhain mit und füttere deinen Partner mit Datenwürfeln.', hint: 'Lass deinen Digi-Partner bis zur 3. Stufe wachsen', goal: ['prisma_partner'], done: 'Gigaflux strahlt – dein Partner ist ausgewachsen!' }
  ], end: 'Das Prisma-Archipel strahlt wieder. Nuri und Tavi feiern deine Entdeckerleistung!' },
];
BI.createInselStory = function (G) {
  const { save, say, persist, P } = G, K = { cur: null }, ST = BI.INSELSTORY, got = id => (save.stk || []).includes(id);
  const S = () => { const s = save.inselstory || (save.inselstory = {}); return s; };
  const of = key => ST.find(q => q.key === key);
  const stage = d => { const a = S()[d.key]; return a == null ? -1 : a; }; /* -1 nicht begonnen, 0..n-1 Akt, n fertig */
  /* Ziele: Sticker-ID · { log, row } (Zeile der Aufgabenliste der Welt erledigt) · { talk, n } (n Bewohner der Insel angesprochen) · { flag } · { einsatz: n } · { medal } */
  const logs = () => (G.logs ? G.logs() : {});
  const residents = key => { const O = BI[key], out = new Set(); if (O && G.folk) for (const n of G.folk()) if (n.p && n.p.name && Math.hypot(n.x - O.x, n.z - O.z) < O.R + 5) out.add(n.p.name); return out; };
  const goalDone = g => {
    if (typeof g === 'string') return got(g);
    try {
      if (g.log) { const f = logs()[g.log], l = f && f(), r = l && l.rows[g.row]; return !!(r && r.ok); }
      if (g.talk) { const names = residents(g.talk), T = save.talked || []; let n = 0; for (const q of T) if (names.has(q)) n++; return n >= g.n; }
      if (g.flag) return !!(save.flags && save.flags[g.flag]);
      if (g.einsatz != null) { const f = logs().einsatz, l = f && f(); return !!(l && l.state.done.length >= g.einsatz); }
      if (g.medal) { const f = logs().einsatz, l = f && f(); return !!(l && l.state.medal); }
    } catch (e) { }
    return false;
  };
  K.goalDone = goalDone;
  const actDone = a => a.goal.every(goalDone);
  /* Fortschritt prüfen: erledigte Akte weiterschalten (leise nachholen, wenn es schon Geschafftes gibt) */
  function advance(d, quiet) {
    const s = S(); let moved = false;
    while (s[d.key] != null && s[d.key] < d.acts.length && actDone(d.acts[s[d.key]])) {
      const a = d.acts[s[d.key]]; s[d.key]++; moved = true;
      if (!quiet) { G.addStars(3); say('📜 ✔ ' + a.done + ' +3 ⭐', 4200); G.fanfare && G.fanfare(); }
      if (s[d.key] >= d.acts.length) { finish(d, quiet); break; }
      else if (!quiet) setTimeout(() => announce(d), 2600);
    }
    if (moved) persist(); return moved;
  }
  /* Roter Faden nach der Inselreise: Das Fest-Feuerwerk hat man in allen Welten gesehen – jede geschaffte Inselgeschichte bringt ein 🌟 Weltenlicht,
     und wenn alle Welten geholfen sind, feiern alle zusammen das Fest der Welten (Sticker „weltenfest“). */
  const lights = () => ST.filter(q => { const a = S()[q.key]; return a != null && a >= q.acts.length; }).length;
  K.lights = () => ({ n: lights(), of: ST.length });
  function finish(d, quiet) { const id = 'geschichte_' + d.key.toLowerCase(), n = lights(), all = n >= ST.length; if (!quiet) { G.addStars(10); setTimeout(() => say('🏆 ' + d.icon + ' „' + d.title + '“ geschafft! ' + d.end + ' +10 ⭐ · 🌟 Weltenlicht ' + n + '/' + ST.length + ' – ' + d.npc + ' kommt zum Fest der Welten!', 7000), 1200); if (G.speak) G.speak(d.end); } if (G.earn) G.earn(id); if (!quiet && !all && save.mode === 'story') setTimeout(() => K.bridge(), 9500); /* Weiterleiten zur nächsten Welt nur im Story-Modus */
    if (all && !got('weltenfest')) { if (G.earn) G.earn('weltenfest'); if (!quiet) { G.addStars(30); setTimeout(() => { say('🎆 Alle ' + ST.length + ' Weltenlichter leuchten! Bürgermeisterin Rosi, Zotik, Mira und die Helden aller Welten feiern mit dir das große Fest der Welten auf der Bunten Insel! +30 ⭐', 9000); G.fanfare && G.fanfare(); if (G.fx) for (let i = 0; i < 6; i++) setTimeout(() => G.fx.burst(P.x + (Math.random() - .5) * 10, 6 + Math.random() * 5, P.z + (Math.random() - .5) * 10, 60, [BI.C.gold, BI.C.pink, BI.C.blue, BI.C.green, BI.C.orange], 12, 1.8, 26, 6), i * 450); if (G.speak) G.speak('Alle Weltenlichter leuchten! Jetzt feiern alle Welten zusammen das große Fest der Welten – und du bist der Held aller Welten!'); setTimeout(() => K.credits(), 9500); }, 8600); } } }
  function announce(d) { const i = S()[d.key], a = d.acts[i]; if (!a) return; const t = a.text + (i === 0 ? ' Hilf uns – dann bringst du ein 🌟 Weltenlicht zum Fest der Welten!' : ''); say(d.icon + ' ' + d.npc + ': „' + t + '“', 8800); if (G.speak) G.speak(t); }
  function start(d) { const s = S(); if (s[d.key] != null) return; s[d.key] = 0; persist(); if (!advance(d, true)) announce(d); else { const a = d.acts[s[d.key]]; if (a) announce(d); else say(d.icon + ' „' + d.title + '“ hast du schon geschafft! 🏆', 3600); } }
  let tmr = 0;
  K.update = function (dt) {
    tmr -= dt; if (tmr > 0) return; tmr = .8; K.cur = null; const x = P.veh ? P.veh.x : P.x, z = P.veh ? P.veh.z : P.z;
    for (const d of ST) {
      const O = BI[d.key]; if (!O) continue; const E = d.extra && BI[d.extra], on = Math.hypot(x - O.x, z - O.z) < O.R + 12 || !!(G.inside && G.inside(d.key)) || !!(E && Math.hypot(x - E.x, z - E.z) < E.R + 12); /* Atlantis liegt unter Wasser: dort zählt „drinnen“ */
      if (S()[d.key] != null) advance(d, false);
      if (on && !K.locked(d)) { if (S()[d.key] == null) start(d); const a = d.acts[S()[d.key]]; if (a) K.cur = { d, a, i: S()[d.key] }; }
    }
  };
  K.locked = d => { const O = BI[d.key]; return !!(G.lockedAt && O && G.lockedAt(O.x, O.z)); };
  /* Anzeige im Aufgaben-Chip, wenn man auf der Insel ist */
  K.goal = function () { const c = K.cur; if (!c) return null; return { icon: c.d.icon, title: c.d.title + ' · Akt ' + (c.i + 1) + '/' + c.d.acts.length, text: c.a.hint }; };
  K.log = function () {
    const rows = []; let n = 0;
    for (const d of ST) { const a = S()[d.key], done = a != null && a >= d.acts.length; if (done) n++; rows.push({ ok: done, icon: d.icon, text: d.title + (a == null ? ' – noch nicht begonnen (geh auf die Insel)' : done ? ' – geschafft! 🏆' : ' – Akt ' + (a + 1) + '/' + d.acts.length + ': ' + d.acts[a].hint), dest: null });
      if (a != null && !done) for (let i = 0; i < d.acts.length; i++) rows.push({ ok: i < a, icon: '  ' + (i < a ? '✔' : '▫'), text: d.acts[i].hint, dest: null }); }
    return { title: '📜 Inselgeschichten · 🌟 Fest der Welten', count: n + ' von ' + ST.length + ' Weltenlichtern', rows };
  };
  /* Roter Faden zwischen den Welten: Rosi zählt die Weltenlichter und schickt einen zur nächsten offenen Welt (mit „👣 Weg“) */
  /* Hauptweg: die Welten kommen in einer festen Reihenfolge (wie BI.STORY_ISLES, von nah nach fern) – jede geschaffte Welt schickt einen zur nächsten */
  const ORDER = () => { const o = (BI.STORY_ISLES || []).map(q => q.key); return ST.slice().sort((a, b) => { const i = o.indexOf(a.key), j = o.indexOf(b.key); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); }); };
  K.order = () => ORDER().map(d => d.key);
  const isDone = d => { const a = S()[d.key]; return a != null && a >= d.acts.length; };
  K.isDone = key => { const d = of(key); return !!(d && isDone(d)); };
  K.next = () => ORDER().find(d => !isDone(d) && BI[d.key] && !K.locked(d)) || null;
  /* Hauptgeschichte im Aufgaben-Chip: nächste Welt (auch wenn man nicht dort ist) – Kapitel zählen nach der Inselreise weiter */
  K.mainGoal = function (base, total) {
    const d = ORDER().find(q => !isDone(q) && BI[q.key]); if (!d) return null; const L = ORDER(), i = L.indexOf(d), a = S()[d.key], act = a != null ? d.acts[a] : null, here = K.cur && K.cur.d === d;
    const isl = (BI.STORY_ISLES || []).find(q => q.key === d.key), wname = isl ? isl.name : d.title;
    return { key: d.key, icon: d.icon, title: 'Kapitel ' + (base + i + 1) + '/' + total + ' · ' + d.icon + ' ' + d.title + (act ? ' · Akt ' + (a + 1) + '/' + d.acts.length : ''), text: here && act ? act.hint : act ? act.hint + ' (auf ' + wname + ')' : 'Reise zu ' + wname + ' – ' + d.npc + ' wartet auf dich', locked: K.locked(d) };
  };
  K.bridge = function () {
    const d = K.next(), n = lights(); if (!d) return false; const L = ORDER(), prev = L.slice(0, L.indexOf(d)).reverse().find(isDone) || null; const en = window.BunteInselI18n && BunteInselI18n.language === 'en', tr = x => (en && BunteInselI18n.t ? BunteInselI18n.t(x) : x);
    const t = en ? (n ? '🌟 ' + n + ' of ' + ST.length + ' world lights are already shining! ' : 'All worlds saw our fireworks! ') + 'Next, ' + d.icon + ' ' + tr(d.title) + ' needs your help – ' + d.npc + ' is waiting for you there. I will show you the way!' : (n ? '🌟 Schon ' + n + ' von ' + ST.length + ' Weltenlichtern leuchten! ' + (prev ? 'Das Weltenlicht ' + prev.icon + ' von „' + prev.title + '“ strahlt hinüber zur nächsten Welt: ' : '') : 'Alle Welten haben unser Feuerwerk gesehen! Jede Welt hütet ein Weltenlicht – nur wenn alle leuchten, können wir zusammen das Fest der Welten feiern. Den Anfang macht ') + d.icon + ' ' + d.title + ' – ' + d.npc + ' braucht deine Hilfe und wartet dort auf dich. Ich zeige dir den Weg!';
    if (G.talk) G.talk(en ? 'Mayor Rosi' : 'Bürgermeisterin Rosi', '👩‍💼', [t]); else { say('👩‍💼 ' + t, 7000); if (G.speak) G.speak(t); }
    if (G.guide) setTimeout(() => G.guide(d.key), 600); return true;
  };
  /* Großes Finale: Abspann wie im Kino – alle Welten, ihre Helden und der Spieler. Später nochmal über das Aufgaben-Buch (📋) ansehen. */
  K.credits = function () {
    if (document.getElementById('biCredits')) return;
    if (!document.getElementById('biCreditsCss')) { const st = document.createElement('style'); st.id = 'biCreditsCss';
      st.textContent = '#biCredits{position:fixed;inset:0;z-index:9500;background:radial-gradient(circle at 50% 30%,#2b2366,#0c0b25 70%);color:#fff;overflow:hidden;display:flex;flex-direction:column;align-items:center;font-family:inherit}'
        + '#biCredits .roll{position:absolute;left:0;right:0;top:100%;text-align:center;animation:biRoll var(--d,40s) linear forwards;padding:0 16px}#biCredits h1{font-size:clamp(30px,8vw,54px);margin:0 0 8px}#biCredits h2{font-size:22px;margin:34px 0 8px;color:#ffd75e}'
        + '#biCredits p{margin:6px 0;font-size:19px;font-weight:700}#biCredits .big{font-size:56px;margin:20px 0}#biCredits .cbtn{position:absolute;bottom:max(18px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:2;font-size:20px;padding:12px 26px;border-radius:999px;border:0;background:#ffcf3a;color:#3a2600;font-weight:800;box-shadow:0 4px 0 #b48500}'
        + '@keyframes biRoll{to{transform:translateY(calc(-100% - 100vh))}}@media (prefers-reduced-motion:reduce){#biCredits .roll{animation:none;top:0;overflow:auto;height:85%}}';
      document.head.appendChild(st); }
    const o = document.createElement('div'); o.id = 'biCredits'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Abspann');
    const en = window.BunteInselI18n && BunteInselI18n.language === 'en', L = (de, e) => en ? e : de; o.dataset.biI18nSkip = '1';
    const roll = document.createElement('div'); roll.className = 'roll'; const add = (tag, txt, cls) => { const e = document.createElement(tag); e.textContent = en && BunteInselI18n.t ? BunteInselI18n.t(txt) : txt; if (cls) e.className = cls; roll.appendChild(e); };
    add('div', '🎆🌟🎆', 'big'); add('h1', L('🌟 Das Fest der Welten', '🌟 The Festival of Worlds')); add('p', L('Alle Weltenlichter leuchten über der Bunten Insel!', 'All world lights are shining over Colorful Island!'));
    add('h2', L('🦸 Held aller Welten', '🦸 Hero of all worlds')); add('p', (G.hero && G.hero()) || L('Du', 'You'));
    add('h2', L('🏝️ Auf der Bunten Insel', '🏝️ On Colorful Island')); (en ? ['👩‍💼 Mayor Rosi', '👨‍🌾 Farmer Heinz', '🐶 Blitz and all pets', '🧑‍🤝‍🧑 all islanders'] : ['👩‍💼 Bürgermeisterin Rosi', '👨‍🌾 Bauer Heinz', '🐶 Blitz und alle Haustiere', '🧑‍🤝‍🧑 alle Inselbewohner']).forEach(t => add('p', t));
    add('h2', L('🌍 Die Welten und ihre Helden', '🌍 The worlds and their heroes')); ST.forEach(d => add('p', d.icon + ' ' + d.title + ' – ' + d.npc));
    add('h2', L('🎉 Danke fürs Spielen!', '🎉 Thanks for playing!')); add('p', L('Die Insel bleibt offen: Es gibt noch viel zu entdecken.', 'The island stays open: there is still lots to discover.')); add('div', '🏝️❤️', 'big');
    roll.style.setProperty('--d', Math.max(30, 14 + ST.length * 2.2) + 's'); o.appendChild(roll);
    const b = document.createElement('button'); b.className = 'cbtn'; b.textContent = L('🏝️ Weiter spielen', '🏝️ Keep playing'); const close = () => { o.remove(); clearInterval(fw); }; b.onclick = close; roll.addEventListener('animationend', () => setTimeout(close, 1500)); o.appendChild(b);
    document.body.appendChild(o); try { b.focus(); } catch (e) { }
    const fw = setInterval(() => { if (G.fx) G.fx.burst(P.x + (Math.random() - .5) * 14, 7 + Math.random() * 5, P.z + (Math.random() - .5) * 14, 40, [BI.C.gold, BI.C.pink, BI.C.blue, BI.C.green], 10, 1.6, 26, 6); }, 1400);
    if (G.speak) G.speak(L('Das Fest der Welten! Danke fürs Spielen, du bist der Held aller Welten!', 'The Festival of Worlds! Thanks for playing, you are the hero of all worlds!'));
  };
  K.dbg = { S, advance, start, stage, ST, goalDone, residents };
  return K;
};
