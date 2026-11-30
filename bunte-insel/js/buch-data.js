'use strict';
/* Bunte Insel – Inhalt von Handbuch 📘 und Lösungsbuch 🗝️ (Text). Wird im Spiel (js/buch.js) und als Markdown (docs/HANDBUCH.md, docs/LOESUNGSBUCH.md, per tools/gen-docs.mjs) benutzt.
   Blöcke: ['p', Text] · ['h', Überschrift] · ['ul', [Punkte]] · ['tip', Text] · ['tbl', [[Spalte1, Spalte2], …]].
   Dynamische Teile (Tasten, Welten, Sticker, Aufgabenlisten, Codes) erzeugt buch.js automatisch aus dem Spiel – neue Inseln/Sticker erscheinen dort von selbst.
   NEUE INHALTE: bitte hier ein bis zwei Sätze zur neuen Welt in WELTEN und eine Lösung in LOESUNG ergänzen (siehe docs/NEUE-INHALTE.md). */
BI.BUCH = {
  handbuch: [
    { id: 'willkommen', icon: '🏝️', title: 'Willkommen auf der Bunten Insel', body: [
      ['p', 'Die Bunte Insel ist eine große, offene Spielwelt für Kinder (ab ca. 4 Jahren, mit Vorlesen und Bildern). Man läuft, fährt, schwimmt und fliegt über die Hauptinsel und viele kleine Welten, spielt Mini-Spiele, sammelt Sterne ⭐ und Sticker 🏅, gestaltet sein Zuhause und erlebt Abenteuer.'],
      ['h', 'Zwei Spielmodi – ein Spielstand'],
      ['ul', ['🌍 Freie Welt: alles ist offen, man kann überall hin und alles ausprobieren – ohne Kapitel und Story-Ansagen.', '📖 Story-Modus: die Hauptgeschichte „Das Fest der Welten“ in 27 Kapiteln – erst die Inselreise mit Bürgermeisterin Rosi, dann jede Welt der Reihe nach. Jede geschaffte Inselgeschichte bringt ein 🌟 Weltenlicht und öffnet die nächste Welt. Man startet zuhause.', '🚗 Fahren: Stick in die Richtung schieben, in die man fahren will (ganz nach unten = rückwärts). In ⚙️ lässt sich „Lenkung: Klassisch“ einstellen.', '💭 Wünsche: Jeden Tag wünschen sich 3 Bewohner etwas (Gedankenblase über dem Kopf). Fang oder find es und sprich sie an – +3 ⭐ und Freundschaft.', '🏛️ Inselmuseum: Igel-Forscherin Ida stellt deine Fische, Käfer und Funde aus (+1 ⭐, seltene +3 ⭐) und verrät, was noch fehlt.', 'Der Modus lässt sich jederzeit im Pause-Menü oder in ⚙️ wechseln. Sterne, Sticker und Aufgaben gelten in beiden Modi.']],
      ['h', 'Speichern'],
      ['p', 'Das Spiel speichert automatisch im Browser (💾 Spielstand 1–3 im Hauptmenü, unter „Wechseln“). Im Pause-Menü gibt es „Jetzt speichern“ und „Sichern (Datei)“.']
    ] },
    { id: 'steuerung', icon: '🎮', title: 'Steuerung', body: [
      ['h', '📱 Touch (Handy, Tablet)'],
      ['ul', ['Links im Bild: Joystick zum Laufen und Fahren (ganz außen = rennen). Der Stick erscheint dort, wo der Finger hintippt.', 'Rechts wischen: Kamera drehen.', 'Die Knöpfe unten rechts zeigen nur, was gerade möglich ist: A = wichtigste Aktion (einsteigen, einkaufen, Türen öffnen …), X = „Baum hauen“ (nur direkt am Baum) sonst die zweite Möglichkeit, Y = die dritte (z. B. „Reden“ mit einer Figur, wenn auch ein Auto oder eine Tür in der Nähe ist). Ist nichts in der Nähe, verschwinden die Knöpfe. Die Beschriftung zeigt immer, was passiert. B: Springen (im Fahrzeug Turbo, Y = Hupe).', 'Figuren sprechen im Textfeld unten: Bild, Name und Text – Tippen schließt es, sonst verschwindet es von selbst.']],
      ['h', '⌨️ Tastatur und Maus'],
      ['p', 'Alle Tasten lassen sich im Pause-Menü unter „⌨️ Tasten & Controller belegen“ frei ändern. Standard:'],
      ['@tasten'],
      ['ul', ['Maus ziehen: Kamera drehen · Mausrad: Abstand.', 'Zifferntasten 1–0: Spaß-Aktionen (Tanzen, Kaugummi, Ball, Feuerwerk, Luftballons, Boxen, Bellen, Suchen, Seifenblasen, XXL).', 'Esc oder P: Pause.']],
      ['h', '🎮 Controller (Xbox, PlayStation, Switch …)'],
      ['p', 'Controller werden automatisch erkannt (erst eine Taste drücken). Unbekannte Controller bekommen einen kurzen Einrichtungs-Assistenten.'],
      ['ul', ['Linker Stick laufen/fahren · rechter Stick Kamera · A Aktion · B Springen/Turbo · X zweite Aktion/Baum hauen · Y dritte Aktion/Hupe', 'RT/LT Gas und Bremse · Start Pause · Select Aufgaben · LB Kamera', 'Steuerkreuz: ↑ Wohin, ← Spaß, → Tasche, ↓ Aufgaben', 'In Menüs: Steuerkreuz bewegt die Markierung, A drückt, B geht zurück. In Mini-Spielen: Stick/Steuerkreuz = Pfeiltasten, A = Leertaste.']]
    ] },
    { id: 'tv', icon: '📺', title: 'Fernseher und Handy-Controller', body: [
      ['p', 'Das Spiel kann auf einem Fernseher oder großen Bildschirm laufen, während Handys (bis 4 Spieler) die Controller sind.'],
      ['ul', ['Am Fernseher/Computer: Hauptmenü → „📺 Spiel am Fernseher öffnen“. Es erscheinen ein Link, ein 4-stelliger Code und ein QR-Code. Mit der Fernbedienung wählen die Pfeiltasten die Knöpfe, OK drückt.', 'Am Handy: Hauptmenü → „📱 Handy-Controller öffnen“ (oder den Link öffnen / QR scannen) und den Code eingeben.', 'Spieler 1 steuert die Hauptfigur (auch Menüs per Zeiger), Spieler 2–4 sind Mitspieler-Figuren. Optional Splitscreen (🪟).', 'Bricht die Verbindung ab, verbindet sich das Handy automatisch neu und bekommt seinen Platz zurück (30 Sekunden reserviert).', 'Mit einem Controller direkt am Fernseher/Computer braucht man kein Handy.']],
      ['tip', 'Der Fernseher merkt sich seinen Code, das Handy den letzten Code – beim nächsten Mal verbindet es sich von allein.']
    ] },
    { id: 'modi', icon: '📖', title: 'Freie Welt und Story-Modus', body: [
      ['p', 'Im Hauptmenü wählt man „🌍 Freie Welt“ oder „📖 Story-Modus“. Beide benutzen denselben Spielstand: alles, was man in einem Modus schafft, zählt auch im anderen.'],
      ['h', 'Story-Modus'],
      ['ul', ['Start zuhause. Das Aufgaben-Buch 📋 zeigt die Hauptquest „Die Inselreise“ mit Fortschrittsbalken.', 'Jede Welt hat 3 klare Aufgaben (Sticker). Sind sie geschafft, öffnet sich die Welt mit Fanfare.', 'Gesperrte Welten liegen hinter einer durchsichtigen Glaswand mit Schlössern; ein Schild zeigt, was zu tun ist.', 'In „🧭 Wohin?“ sind gesperrte Orte mit 🔒 markiert, ohne Weg-Anzeige und ohne Hinzaubern.', 'Neue Welten, die später ins Spiel kommen, werden automatisch gesperrt und bekommen eigene Aufgaben.']]
    ] },
    { id: 'orientierung', icon: '🧭', title: 'Orientierung und Menüs', body: [
      ['ul', ['⭐ oben links: deine Sterne. 📋 Aufgaben & Hinweise, ⚙️ Einstellungen, ⏸ Pause, runde Minikarte oben rechts.', 'Links: 🎒 Tasche (Futter, Gegenstände), 🎉 Spaß (Tanz, Spiele, Karten …), ☰ Mehr (Wohin, Kamera, Bauen …).', '🧭 Wohin?: Orte nach Themen. 👣 zeigt den Weg (Pfeil + Entfernung), ✨ zaubert dich hin.', '⚙️ Einstellungen: Tag & Nacht, Vorlesen, Musik, Geräusche – außerdem 📚 Handbuch & Lösungen, 🔑 Code eingeben, 🐞 Fehler melden und der Moduswechsel.', 'Pause-Menü: Spielstand speichern, Mitspielen, Eltern-Bereich (Knopf gedrückt halten), Tasten belegen, Modus wechseln.']]
    ] },
    { id: 'fahren', icon: '🚗', title: 'Fahren, Schwimmen, Fliegen', body: [
      ['ul', ['Fahrzeuge: an ein Fahrzeug herantreten, A „Einsteigen“. Laufende Autos erst anhalten (A), dann einsteigen. Hupe, Turbo, bei Polizei/Feuerwehr Sirene (X/F).', 'Mitfahren: bei einem Freund einsteigen; nur der Fahrer lenkt.', 'Zug, Segelboot ⛵, Hubschrauber 🚁: einsteigen und die Insel von oben oder vom Wasser entdecken; Hubschrauber/Boot geben Sticker.', 'Schwimmen: am Strand und im Meer kann man überall schwimmen – es gibt keine unsichtbaren Mauern. Nur ganz weit draußen ist Schluss.', 'Brücken verbinden die Hauptinsel mit den Welten.']]
    ] },
    { id: 'fahrzeugmenue', icon: '🚗', title: 'Fahrzeug-Menü', body: [
      ['p', 'Alle Fahrzeuge des Spiels stehen unter 🧭 Wohin? → Reiter 🚗 Fahrzeuge (28 Arten plus Boot und Piratenschiff).'],
      ['ul', ['🚗 Herholen: Auto, Polizei, Krankenwagen, Feuerwehr, Bus, Traktor, Mähdrescher, Hubschrauber, RC-Auto und alle Spielzeug-Fahrzeuge bekommst du als eigenes Exemplar neben dich gestellt.', '👣 Weg zeigen und ✨ Hinzaubern führen zu Fahrzeugen, die zu ihrer Welt gehören (Schlüsselschwert-Mobil, Reit-Drache, Fellnasen-Mobil, Wannen-Mobil, Aqua-Gleiter, Nautilux, Segelboot).', 'Spielzeug-Fahrzeuge (Tretroller, Fahrrad, Autoscooter, Aufsitzmäher, Rutschauto, Motorrad, Taxi, Eiswagen, Limousine, RC-Hubschrauber, Skateboard, Rollator) kaufst du im Spielzeugladen 🧸 (Reiter 🚗 Fahrzeuge); vorher zeigt das Menü 🔒.', 'Im Story-Modus sind Fahrzeuge gesperrter Welten mit 🔒 und den fehlenden Aufgaben markiert.']]
    ] },
    { id: 'zuhause', icon: '🏠', title: 'Zuhause, Garten und Bauernhof', body: [
      ['ul', ['Jeder Held hat eine eigene Wohnung mit Garten. Zimmer einrichten, im Bett schlafen, im Garten ernten.', 'Bauernhof (Bauer Heinz): Tiere streicheln, Felder mähen, in der Hofküche kochen. Hof-Aufgaben stehen oben im Aufgaben-Chip.', 'Freunde besuchen: ❤️ Herzen für das Zimmer schenken.']]
    ] },
    { id: 'gebaeude', icon: '🚪', title: 'Gebäude betreten', body: [
      ['p', 'Alle massiven Gebäude der Welten haben eine echte Haustür und eine goldene Türmatte davor. Auf die Matte stellen, A „… betreten“.'],
      ['ul', ['Drinnen gibt es je nach Haus Bett (ausruhen), Tisch (Snack ⭐), Bücherregal (Tipps), Schatztruhe (einmal pro Haus: ⭐ + Futter), Bewohner zum Reden, Läden, Schmiede, Fernrohr, Kristallkugel, Thron …', 'Die Uralte Höhle auf der Rätsel-Insel hat einen Abstieg ins Mini-Spiel.', 'Am Ausgang „Hinausgehen“. Neu betretene Häuser geben ⭐; Sticker für 5, 20 und 40 Gebäude und für 10 Truhen.']]
    ] },
    { id: 'begleiter', icon: '🐾', title: 'Haustiere und Begleiter', body: [
      ['ul', ['Unter „Mein Held → 🐾 Haustier“ wählst du dein Tier. „Mitnehmen“ lässt es überall mitkommen, „Zu Hause lassen“ wartet es in der Wohnung.', 'Freischaltbare Tiere: 🦊 Funki (Sticker Schlüsselreisender), 🦝 Räubi (Bucht-Besucher), 🦄 Sternenstaub (Karussell-Kind), 🐻 Brummi (Türöffner).', 'Maskottchen aus den Welten (z. B. Zündel, Willi, Felli) werden dort als Partner freigeschaltet.', 'Dein Kapselmonster (Rätsel-Insel) ist ebenfalls ein Begleiter, sobald du am Kapsel-Schrein ein Ei gewählt hast – es kämpft im Wald weiter mit.']]
    ] },
    { id: 'figuren', icon: '🧑‍🎤', title: 'Figuren und Spielzeugladen', body: [
      ['ul', ['Unter „Mein Held“ wählst du aus über 70 Figuren: die Klassiker (Jannis, Mia, Fee Luna, Ritter Ben …), Helden aus den Welten (Käpt’n Muschel, Fee Glimmer, Drachenwächterin Brisa, Kapselmeisterin Pim, Lichtwanderer Lio, Schwammi, Orakel Okeana, Mira von Lunaris …) Gäste aus anderen easygames (Kiko, Hopsi, Krawallvogel Rudi, Pingu, Rico, Rosa, Suki …) und deinen eigenen Held im Studio.', '🎮 easygames-Treff (Hauptinsel, östlich vom Startplatz, im Wohin-Menü): 20 Gäste aus anderen easygames-Spielen laufen dort herum. Sprich sie an – jeder erzählt, aus welchem Spiel er kommt (+1 ⭐ pro neuem Gast). Nach 8 Gesprächen gibt es den Sticker „Gästefreund“ 🎮.', 'Spielzeugladen 🧸: 7 Reiter – Mützen, Zubehör, Spielzeug, Zimmer, Hüte & mehr, 🚗 Fahrzeuge (zum Herholen) und 💍 Style (Brillen, Ohrringe, Ketten, Stirnbänder, Masken, Bärte, Uhr, Regenbogen-/Fuchs-Look). Gekaufte Sachen liegen im Rucksack 🎒.']]
    ] },
    { id: 'sterne', icon: '⭐', title: 'Sterne, Sticker und Läden', body: [
      ['ul', ['⭐ Sterne gibt es für Aufträge, Kapitel, Mini-Spiele, Tagesgeschenk, Schätze, Truhen … Mit Sternen kauft man im Spielzeugladen, in Läden und Automaten.', '🏅 Sticker sind Erfolge (über 100). Jeder gibt +2 ⭐. Alle stehen im Lösungsbuch mit ihrer Aufgabe.', 'Das Tagesgeschenk wartet beim ersten Start jedes Tages; Tage hintereinander spielen gibt den Sticker „Stammgast“.']]
    ] },
    { id: 'kaempfen', icon: '⚔️', title: 'Kämpfen und Monster', body: [
      ['ul', ['Arena: Kämpfe gegen Gegner (Sticker „Kämpfer“). Wald-Insel: Waldmonster, Trickfilm-Monster und Riesen-Gegner.', 'Das Kapselmonster (Rätsel-Insel, Kapsel-Schrein) kämpft mit, wird gefüttert und entwickelt sich bis Stufe 5.', 'Schwert verbessern: Schmiede auf der Rätsel-Insel (kostet ⭐).', '🎒 Ausrüstung kaufen: Waldhändlerin Fenja (Wald-Insel), Boro (Schmiede in Lunaris) oder Kampfmeister Kai (Arena). Waffen (Stock, Schwert, Bogen, Hammer, Zauberstab), Schilde, Herz-Amulett und Tränke.', '💪 Kampfstufe: Jedes besiegte Monster gibt Erfahrung. Höhere Stufe = mehr Herzen und stärkere Schläge.', 'Wird die Lebensanzeige leer, ist der Kampf vorbei – nichts geht verloren.']]
    ] },
    { id: 'spiele', icon: '🕹️', title: 'Mini-Spiele und Spielautomaten', body: [
      ['ul', ['🎉 Spaß-Menü: viele Mini-Spiele (Geschicklichkeit, Denken, Lernen), allein oder mit Freunden.', 'Spielautomaten stehen auf vielen Inseln und passen zur Welt. Sie geben ⭐.', 'Mit Controller: Stick/Steuerkreuz = Pfeiltasten, A = Leertaste, B = zurück.']]
    ] },
    { id: 'themen', icon: '🎪', title: 'Themenbereiche', body: [
      ['p', 'Auf vier Inseln gibt es kleine Themenbereiche mit eigenem Spiel (🧭 Wohin? → Spiele):'],
      ['ul', ['⛳ Minigolf (Fußball-Insel): bei Gustl starten. Einmal tippen = Richtung, noch einmal = Kraft. 3 Bahnen, wenig Schläge = mehr ⭐.', '🦕 Dino-Ausgrabung (Rätsel-Insel): jeden Sandhügel dreimal graben, alle 6 Knochen zu Professorin Fossi bringen.', '🍭 Zuckerland (Regenbogeninsel): Lolli startet die Bonbon-Jagd – 12 Bonbons in 100 Sekunden. Daneben dreht die Zuckerwatte-Maschine.', '🔭 Sternwarte (Hauptinsel): am Fernrohr Sternbilder verbinden – die Sterne der Reihe nach antippen, der blinkende ist der nächste.']]
    ] },
    { id: 'welten', icon: '🗺️', title: 'Die Welten', body: [['@welten']] },
    { id: 'mitspielen', icon: '👥', title: 'Mitspielen', body: [
      ['ul', ['Hauptmenü → „👥 Mitspielen“: „Neues Spiel eröffnen“ gibt einen Code zum Teilen, „Spiel beitreten“ nimmt einen Code oder QR.', 'Fernseher-Codes im Beitreten-Feld machen das Handy automatisch zum Controller.', 'Das Kart-Spiel (anmacha-kart) hat ebenfalls einen Beitritts-Code (?join=CODE).']]
    ] },
    { id: 'hilfe', icon: '🛟', title: 'Hilfe, Eltern, Fehler melden', body: [
      ['ul', ['Eltern-Bereich: im Pause-Menü „👪 Eltern“ gedrückt halten – Lautstärke, Sparmodus, Vorlesen, Jahreszeit, Pausen-Erinnerung.', '🐞 Fehler melden (⚙️ oder Pause-Menü): kurze Beschreibung schreiben, das Spiel hängt Gerät, Welt und letzte Fehler an. „Per Mail senden“ öffnet das Mailprogramm (ricorewioriginal@gmail.com), „Kopieren“ legt den Bericht in die Zwischenablage.', '🔑 Code eingeben (⚙️): Geheimcodes für Specials und Freischaltungen (siehe Lösungsbuch).', 'Läuft etwas ruckelig: im Eltern-Bereich den Sparmodus einschalten.']]
    ] }
  ],
  loesung: [
    { id: 'reise', icon: '📖', title: 'Die Inselreise Schritt für Schritt', body: [['@reise']] },
    { id: 'freischalten', icon: '🔓', title: 'Story: Welten freischalten', body: [['p', 'Für jede Welt müssen 3 Sticker geschafft werden. Die Aufgaben stehen auch an der Glaswand, im 🧭 Wohin? und im Aufgaben-Buch.'], ['@freischalten']] },
    { id: 'geschichten', icon: '📜', title: 'Inselgeschichten', body: [['p', 'Betrittst du eine Welt, erzählt dir eine Figur dort ihre Geschichte in Akten. Jeder Akt hat ein Ziel (ein Sticker); schon Geschafftes zählt gleich mit. Pro Akt +3 ⭐, am Ende +10 ⭐ und ein Sticker. Der Aufgaben-Chip oben zeigt den nächsten Akt, solange du auf der Insel bist.'], ['@geschichten']] },
    { id: 'raetsel', icon: '🗿', title: 'Rätsel-Insel der Uralten', body: [
      ['p', 'Brücke im Süden. Zelda-/Lufia-Gefühl: Rätsel im Prüfungsturm, Dorf, Schmiede, Kapsel-Schrein und die Uralte Höhle.'],
      ['ul', ['Truhe in der Vorhalle des Prüfungsturms öffnen → Bomben.', 'Raum 1 – Block-Rätsel: den Block (Aktion „Block schieben“) zuerst nach oben, dann auf die leuchtende Platte (Lichtstrahl, Schild „Block hierher schieben!“) schieben → Tor A öffnet, dahinter die Bogen-Truhe.', 'Raum 2: mit dem Bogen den blauen Kristall treffen (von weit weg zielen) → Wasser/Tor öffnet sich.', 'Rissige Wand: in Raum 2 leuchtet an der Seitenwand eine Platte mit Rissen und dem Schild „💣 Rissige Wand“. Davorstellen, A „Bombe legen“, Abstand halten → Wand bricht, dahinter die Truhe mit dem Enterhaken.', 'Abgrund: an den Haken-Pfosten „Enterhaken“ benutzen und hinüberschwingen → Schatz des Turms.', 'Kapsel-Schrein: ein Ei wählen, Kapselmonster füttern (Futter aus Truhen/Läden) bis Stufe 5.', 'Schmiede: Schwert gegen ⭐ verbessern. Dorf: 6 Schatztruhen im Umland.', 'Uralte Höhle: Tür betreten, über die Stufen ins Mini-Spiel absteigen.']],
      ['tip', 'Der Titan Kron (Wald-Insel) wird mit verbessertem Schwert und Kapselmonster viel leichter.']
    ] },
    { id: 'waldinsel', icon: '🌲', title: 'Wald-Insel (hier wird gekämpft)', body: [
      ['p', 'Holzbrücke an der Nordküste der Rätsel-Insel. Hier wird wie in einem Rollenspiel gekämpft – mit Kampfstufe und gekaufter Ausrüstung.'],
      ['ul', ['🏕️ Waldlager: sicher, keine Monster. Herzen und Energie füllen sich schnell wieder auf. Heilquelle = sofort voll.', '🎒 Waldhändlerin Fenja: Waffen, Schilde, Amulett und Tränke kaufen und anlegen.', 'Fünf Lichtungen mit Monstern aus den Welten: 🗿 Titanenkreis, 🗝️ Schattenhain, 🌙 Mondlichtung, 🎬 Tintenschlucht, 🫧 Muschelstrand.', 'Auf einer Lichtung 8 Monster besiegen → der Wächter erscheint (Titan Kron, Dunkelriese, Mondwolf-König, Der große Klecks, Planktos Riesen-Roboter).', 'Alle fünf Wächter besiegt → Sticker „Held des Waldes“.']],
      ['tip', 'Sternenbogen: schießt aus der Ferne (👊). Donnerhammer: der Tritt 🦵 wird zur Schockwelle. Funkelstab: ✨ kostet weniger Energie und trifft weiter. Ein Schild nimmt Monstern viel Kraft.']
    ] },
    { id: 'schluessel', icon: '🗝️', title: 'Schlüsselreich', body: [
      ['p', 'Mit dem Lichtschlüssel öffnest du 5 Schlüssellöcher, danach das Tor der Herzen.'],
      ['ul', ['🌴 Strand der Freunde: 5 Sternfrüchte von der krummen Palme und am Strand sammeln.', '🕰️ Dämmerstadt: Meersalz-Eis kaufen → zu Uhrmacher Tilo bringen → die Glocke am Uhrturm läuten.', '🏰 Kristall-Burg: Licht-Rätsel im Burghof (Platten in der gezeigten Reihenfolge betreten; die Folge wird jede Runde länger).', '🌲 Wald der Schatten: 8 Glühpilze sammeln. 🗼 Schleier-Turm: 3 Licht-Splitter finden.', 'Alle fünf Schlüssellöcher offen → Tor der Herzen öffnen (Feuerwerk!). Laternen anzünden (12), Ringstraße abfahren, Schlüsselschwert-Mobil fliegen.']]
    ] },
    { id: 'schwamm', icon: '🧽', title: 'Schwammi-Bucht', body: [
      ['p', 'Brücke im Norden. Unterwasser-Stadt-Gefühl mit vielen kleinen Aufgaben.'],
      ['ul', ['In der Knusper-Krabbe an der Theke essen (drei verschiedene Gerichte → „Stammgast“); dort gibt es auch das Burger-Mini-Spiel.', 'An Schwammis Fruchthaus klingeln, Sternchens Stein hochheben, bei Plankto am Eimerchen vorbeischauen.', 'Quallen fangen (5), Karate bei Sunny (10×), Wannen-Mobil im Heldenheim fahren.', 'Die Häuser der Bucht lassen sich betreten (Truhen!).']]
    ] },
    { id: 'maerchen', icon: '🎠', title: 'Märchenland', body: [
      ['p', 'Brücke im Nordwesten. Märchenpark mit Schloss, Basar, Taxi und Umzug.'],
      ['ul', ['Karussell, Schwanenboot (Perlenlagune), Eisrutsche vom Frostgipfel, Schloss-Show am Pult vor dem Schloss, Umzug (8 Sekunden bei den Wagen bleiben).', 'Wunschbrunnen: 3 Wünsche (+1 ⭐ je Wunsch). Feenstaub von Fee Glimmer holen und fliegen. Greifer im Spielzeug-Land: 5 Gewinne.', 'Basar mit Zelten und Händler Aladin; Taxi fährt zwischen den Orten. Stempelheft: 10 Orte besuchen.']]
    ] },
    { id: 'weitere', icon: '🌊', title: 'Weitere Welten', body: [
      ['ul', ['🏖️ Badestrand: Meer, Wasserrutsche, Hüpfburg, Rutschen-Sticker.', '🔱 Atlantis (Treppe nach unten an der Küste): Hologramm-Archiv, Stufenberg, Kristall-Harfe, Schwerelos-Halle, Aqua-Gleiter.', '🦊 Zotik – Lunaris, Dorf am Mondblick: Quest „Der erste Riss“ (Mira am Kristallbrunnen → 3 Mondkräuter → 5 Riftlinge beruhigen → Professorium → Mondtor auf Vollmond 🌕 → Mondwolf am Risstor → Bericht).', '📻 Funkwelle: 13 Sender je 20 Sekunden hören (+1 ⭐, alle +10 ⭐).', '🐉 Drachenhöhen: Fackeln, Kristall-Freunde, Flugringe, Himmelstor „Drachenflug“.', '🚢 Dampfer-Hafen: Farbeimer, Orchester, Noten, Stummfilm. 🏗️ Bauland: Blöcke bauen, Startblock. ⚽ Fußball-Arena: Tore schießen, Turnier.', '🗺️ Schatzsuche: mit Schatzmeister Piet reden und alle 8 Kisten finden.', '🌀 Prisma-Archipel: drei Licht-Rätsel (Hinweis-Tafel lesen), 7 orange Sternkugeln einsammeln und am Altar den Lichtdrachen rufen, im Turnier-Ring mit der Ki-Welle alle 3 Kristalle treffen, im Duell-Stadion gegen Kaia 3 von 5 Runden gewinnen (Feuer > Pflanze > Wasser > Feuer), am Kartenautomaten 12 Runenkarten sammeln, im Datenhain das Partner-Ei nehmen und mit Datenwürfeln füttern (4 → Byton, 10 → Gigaflux).']]
    ] },
    { id: 'taschi', icon: '🌀', title: 'Taschi-Land: das Portal zum Taschi-Spiel', body: [
      ['p', 'Brücke im Osten. Die Taschis sind in ihr eigenes easygames-Spiel umgezogen – mit Fangen, Kämpfen und Orden. In Taschi-Land steht dafür das große Portal.'],
      ['ul', ['🔬 Professor Ulme steht vor der Arena und erklärt, wohin die Taschis gezogen sind.', '🗿 Die große Statue auf dem Platz hält die allererste Taschi-Kapsel.', '🌀 Das Portal steht mitten in der Arena: hineingehen (Aktion-Knopf) → „Los geht’s!“. Das Inselspiel wird gespeichert, dann öffnet sich das Taschi-Spiel. Mit „Zurück“ im Browser kommst du wieder auf die Insel.', '🐾 Echte Taschis aus dem Taschi-Spiel laufen, hüpfen und schweben frei herum: hingehen und mit dem Aktion-Knopf streicheln – sie hüpfen vor Freude und erzählen von sich. 5 verschiedene gestreichelt = Taschi-Freund (⭐ +5).', '🎒 Vier Taschi-Trainer (Lea, Ben, Ida, Tom) spazieren mit ihrem Partner-Taschi über die Insel und erzählen vom Taschi-Spiel.', '✨ Am Starter-Tisch und auf der Statue siehst du die Taschi-Kapseln – genau wie im Taschi-Spiel.', '🎈 Der Heißluftballon hinten im Lager ist ein Fahrzeug zum Einsteigen.']],
      ['tip', 'Alte Spielstände mit Taschi-Team bleiben gespeichert – es geht nichts verloren.']
    ] },
    { id: 'portale', icon: '🌀', title: 'Spiel-Portale & Welten-Shows', body: [
      ['p', 'In vier Welten steht ein leuchtendes Portal zu einem anderen easygames-Spiel. Hingehen, Aktion-Knopf drücken, „Los geht’s!“ wählen – dein Inselspiel wird vorher gespeichert.'],
      ['ul', ['🏳️‍🌈 Regenbogenwelt → Gay Life! (Spielesammlung)', '🪽 Drachenwelt → AERU – Die Sterneninseln', '🎙️ Radiowelt → AnMaCha – Der Podcast', '🛒 Stadt → Marktrausch (Supermarkt-Simulator)', '🌀 Taschi-Land → Taschi']],
      ['p', 'Jede dieser Welten hat außerdem eine Mitmach-Show: 🎉 Konfetti-Kanone (Regenbogen), 🐉 Drachenhorn – der Drache fliegt herab und speit Feuer, 🎛️ DJ-Pult mit tanzendem Equalizer (Radio), 🎆 Stadtfest-Feuerwerk (Stadt).'],
      ['tip', 'Die erste Show jeder Welt bringt jeden Tag +1 ⭐. Alle Portale findest du auch unter 🧭 Wohin? → Spiele.']
    ] },
    { id: 'freunde', icon: '💞', title: 'Freundschaft mit Bewohnern', body: [
      ['p', 'Die Bewohner merken sich dich! Jedes Gespräch am Tag bringt Freundschaft, die Herzen siehst du im Gesprächsfenster (bis zu 5 ❤️).'],
      ['ul', ['💬 Einmal am Tag reden: +1 Freundschaft', '🎁 Direkt nach dem Gespräch zeigt der Knopf „Geschenk“: für 3 ⭐ gibt es +2 Freundschaft (einmal am Tag je Bewohner)', '💐 Ein Blumenstrauß aus dem Garten: +3 Freundschaft', '❤️ Jedes neue Herz bringt Sterne, ab 3 Herzen bekommst du ein Dankeschön-Geschenk und eine persönliche Begrüßung']],
      ['tip', 'Sticker: 💞 Guter Freund (3 Herzen) und 💖 Beste Freunde (5 Herzen). Deine Freunde stehen im Aufgaben-Buch unter 💞 Freundschaften.']
    ] },
    { id: 'wunsch', icon: '🌠', title: 'Wunsch-Insel (hinter dem Schlüsselreich)', body: [
      ['p', 'Eine lange Holzbrücke an der Westküste des Schlüsselreichs führt zur Wunsch-Insel. Hier leben Kira und Silvan – und hier geht der Abend nicht ohne Abenteuer zu Ende.'],
      ['ul', ['🌟 Wunschfrüchte: 3 Stück – an der krummen Palme am Strand, hinter der Hütte und unter dem großen Baum. Danach leuchtet am Baum ein geheimes Zeichen: ☀️ → 🌙 → ⭐ → 💖 → 🗝️.', '🕳️ Geheime Schlucht: Erst den Kristall am Eingang berühren, dann die 5 Wandzeichen in der Reihenfolge vom Baum berühren – das Tor öffnet sich, du bekommst den Wunschschlüssel (im Wuschel-Laden wählbar).', '🛶 Floß: 3 Stämme 🪵, 2 Seile 🧵, 1 Segel ⛵ finden (auch auf Felsen und am Turm), am Bauplatz zusammensetzen, dann Probefahrt zur roten Boje.', '🗼 Aussichtsturm: Stufen hochklettern, durchs Fernrohr schauen. 📦 3 Truhen (Turm, zwei Felsen) und 5 Sternscherben auf den Felsen. Ein Holzsteg verbindet Turm und Felsen C.', '🌑 Einbruch der Dunkelheit: Wenn alles andere fertig ist, löst die Hängematte den Sonnenuntergang aus. 40 Sekunden gegen Schattenwesen durchhalten (⚔️ schlagen, 🌀 ausweichen, ✨ Lichtwelle).', '🏟️ Schattenarena: 3 Runden mit Krabblern, Springern, Schützen und Wirblern, dann Endgegner Umbra. Umbras Panzer hält jeden Treffer ab – lock ihn beim Sturmangriff gegen einen Pfeiler, dann ist er betäubt und verwundbar.']],
      ['p', 'Steuerung im Kampf: ⚔️ Angriff (J), 🌀 Ausweichen (K), ✨ Lichtwelle (L, lädt sich durch Treffer auf). Die dritte Angriffs-Kombo trifft doppelt. Wer verliert, verliert nichts und darf es gleich nochmal versuchen.']
    ] },
    { id: 'themen', icon: '🎪', title: 'Themenbereiche', body: [
      ['ul', ['⛳ Minigolf: Bahn 1 hat einen Klotz in der Mitte – schräg an der Bande vorbei spielen. Bahn 2: im Zickzack um die zwei Klötze. Bahn 3: warten, bis die Windmühlen-Flügel quer stehen. Halbe Kraft reicht meistens; nach 6 Schlägen rollt der Ball von selbst ins Loch.', '🦕 Dino: Die 6 Hügel liegen im Kreis um den Museumssockel. Jeder gefundene Knochen erscheint auf dem Sockel. Danach Professorin Fossi ansprechen (+5 ⭐, Sticker). Später gibt es in den Hügeln noch Fossil-Splitter.', '🍭 Zuckerland: Die Bonbons schweben über der ganzen Regenbogeninsel, nicht nur im Zuckerland. Alle 12 = 4 ⭐ und Sticker „Naschkatze“.', '🔭 Sternwarte: 5 Sternbilder (Großer Wagen, Herz, Fisch, Rakete, Katze). Jedes neue +2 ⭐, alle 5 = Sticker „Sternengucker“.']]
    ] },
    { id: 'huepf', icon: '🍄', title: 'Hüpfland (Insel im Westen)', body: [
      ['p', 'Eine bunte Hüpf-Insel über die Brücke im Westen (🧭 → „Hüpfland“). Pia und Pelle helfen dir, Flitzefuchs Ferdi fordert dich heraus, und in der Burg grummelt Felsenkönig Brocko. Alles hier ist selbst erfunden.'],
      ['ul', ['🦕 Dino Tupfi (Dino-Stall): einsteigen wie bei einem Fahrzeug, Hupe-Knopf = Riesensprung. Verlassen trabt er nach einer Weile zurück in den Stall.', '🟢 Röhren: Vor einer Röhre „In die Röhre!“ drücken – du kommst bei der Röhre mit derselben Farbe wieder heraus. Die Kicher-Blume schaut nur zum Hallo-Sagen heraus.', '⭐ Sternblöcke: 12 goldene Blöcke schweben in Sprunghöhe. Stell dich darunter und spring – dein Kopf stößt sie an (+1 ⭐, alle 12 = +5 ⭐). Auf Tupfi geht es mit dem Riesensprung.', '🪙 Münzen: auf Wegen, Hügeln und vor der Burg – 20 Münzen = 1 ⭐. Sie kommen nach einer Weile wieder.', '🏁 Kart-Rennen: ins gelbe Flitzer-Kart steigen und durchs Start-Tor fahren (oder am Tor „Rennen starten“). 3 Runden gegen Ferdi, Pia und Pelle. Glitzerkisten ✦ geben Turbo, Münzen oder eine Kicher-Wolke, gelbe Pfeile machen schnell. Abkürzen über den Rasen zählt nicht. Platz 1 = 5 ⭐.', '🦖 Hüpf-Abenteuer: Automat am Platz – 2D-Level mit Röhren, Sternblöcken (von unten anstoßen) und Schnecken zum Draufhüpfen. Achtung, wenn die Kicher-Blume aus der Röhre schaut!', '🪨 Burg Felsenstein: Am Tor „Mutprobe starten“. Lauf auf den leuchtenden Knopf, dann auf den nächsten – Brocko lässt Kiesel rollen, über die du springst. Nach 3 Knöpfen lacht er und gibt den Sonnenstern zurück (+10 ⭐). Erwischen dich 3 Kiesel, fängst du einfach neu an.']]
    ] },
    { id: 'aufgaben', icon: '📋', title: 'Alle Aufgaben der Welten', body: [['@aufgaben']] },
    { id: 'sticker', icon: '🏅', title: 'Alle Sticker', body: [['p', 'So bekommst du jeden Sticker:'], ['@sticker']] },
    { id: 'codes', icon: '🔑', title: 'Geheimcodes', body: [['p', 'Eingabe über ⚙️ → „🔑 Code eingeben“ (Groß-/Kleinschreibung egal). Specials lassen sich mit demselben Code wieder ausschalten.'], ['@codes']] },
    { id: 'tricks', icon: '💡', title: 'Tipps und Tricks', body: [
      ['ul', ['Sterne sparen: erst Aufgaben und Tagesgeschenk, dann einkaufen.', 'Schnell reisen: 🧭 Wohin? → ✨ (im Story-Modus nur zu offenen Welten).', 'Schnelle Sterne: Am 🎮 easygames-Treff bringt jeder neue Gast, den du ansprichst, 1 ⭐.', 'Truhen in Häusern öffnen – jedes Haus hat eine, 10 Truhen geben einen Sticker.', 'Futter für das Kapselmonster: in Häusern (Tisch, Truhen) und im Laden.', 'Zwei Aktionen in der Nähe? A = erste, X = zweite Aktion.', 'Hängt etwas? 🐞 Fehler melden hilft bei der Weiterentwicklung.']]
    ] }
  ],
  /* Kurze Beschreibung je Welt (Schlüssel = BI.<KEY>), für Handbuch „Die Welten“ */
  welten: {
    CITY: 'Große Stadt mit Hochhäusern, Läden und Verkehr – alle Gebäude sind begehbar.', PUPS: 'Fellretter-Bucht: Einsatz-Tafel und Rettungs-Einsätze mit den Fellrettern.', RAINBOW: 'Regenbogeninsel: eine bunte Insel zum Entdecken.',
    DAMPF: 'Dampfer-Hafen: Schiff, Orchester, Farbeimer und Freiluftkino.', DRACHEN: 'Drachenhöhen: Aufwind, Flugringe, Kristall-Freunde und das Himmelstor.', PARK: 'Freizeitpark: Attraktionen fahren, Park bauen und verwalten (Park-Büro).',
    FUSSBALL: 'Fußball-Arena: Tore schießen und Turniere gewinnen.', HUEPF: 'Hüpfland: Dino Tupfi reiten, Röhren-Reisen, Sternblöcke, Kart-Rennen, Hüpf-Abenteuer und Brockos Burg.', BAULAND: 'Bauland: eigene Häuser aus Blöcken bauen, Pixel-Plan-Automat.', MAERCHEN: 'Märchenland: Schloss, Karussell, Basar, Taxi, Umzug und viel Mitmachen.',
    SCHLUESSEL: 'Schlüsselreich: Lichtschlüssel, Schlüssellöcher, Tor der Herzen – und dahinter die Wunsch-Insel mit Schlucht, Floß, Dunkelheit und Schattenarena.', SCHWAMM: 'Schwammi-Bucht: Unterwasser-Stadt mit Knusper-Krabbe und Fruchthaus.', RAETSEL: 'Rätsel-Insel der Uralten: Prüfungsturm, Kapselmonster, Schmiede, Uralte Höhle.',
    ZOTIK: 'Zotik & Lunaris: Dorf am Mondblick mit Kristallbrunnen, Mondwald, Mondtor, Risstor mit Mondwolf, Professoriums Nautilux, Lagerfeuer der Weltenreisenden und Tor ins große Zotik-Spiel.', RADIO: 'Funkwelle: 13 Radiosender, Visual Radio, Noten sammeln.', PRISMA: 'Prisma-Archipel: Ki-Garten mit Tempel, Turnier-Ring (Ki-Welle) und sieben Sternkugeln für den Lichtdrachen, Runen-Arena mit Duell-Stadion, Holo-Monstern und Runenkarten, Datenhain mit Datentor und Digi-Partner zum Großziehen, goldene Flugwolke.', TASCHI: 'Taschi-Land: Taschis fangen, rundenweise kämpfen, Arena und 8 Orden sammeln.', ATLANTIS: 'Atlantis: versunkene Stadt mit Hologramm-Archiv, Harfe und Aqua-Gleitern.'
  }
};
