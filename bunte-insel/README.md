# Bunte Insel

Kinderspiel mit kleiner offener Insel-Welt (Three.js r128 per CDN, sonst keine Bibliothek, nichts zum Nachladen – Sounds und Musik werden im Browser erzeugt). Läuft am Handy (fester virtueller Joystick) und am PC (Tastatur/Maus).

## Konsolen-Optik und Spielgefühl ✨
- **Licht und Oberflächen** (`js/nextgen.js`): alle Materialien laufen durch einen gemeinsamen Shader mit echten Schatten, Himmels- und Bodenlicht, Spiegelungen, Strukturen (Gras, Asphalt, Pflaster, Sand, Putz, Holz, Dachziegel), Wolkenhimmel, Meer mit Brandung und einer Nachbearbeitung (Leuchten, Farbabstimmung). Drei Stufen (`BI.NG.tier` 0–2) regeln sich bei wenig Bildern selbst herunter. Prüfen: `?hq=1` alles an, `?hq=0` sparsam, `?ng=0` alte Optik.
- **Figuren, Hunde, Bäume, Gras**: runde Körper aus einem Guss, Strähnen-Frisuren, Laubkronen aus Blättern, abgerundete Kanten, Rasen, der sich um den Helden biegt.
- **Oberfläche**: Ladebild aus dem Spiel (`loading.webp`), Startmenü mit dem Helden im Bild, Insel-Handy mit großen Kacheln, Dialoge mit Porträt und laufendem Text, dunkles Glas für die Spielanzeige. Eine Schrift (Fredoka, OFL, `fonts/`) und ein Symbolsatz (Phosphor Icons, MIT, `js/icons.js`), beides liegt offline bei. Alle Element-IDs und die Bedienung mit Touch, Tastatur, Controller und Fernseher sind gleich geblieben.
- **Spielgefühl** (`js/feel.js`, `?feel=0` aus): weiches An- und Auslaufen, Landung mit Staub und Federn, Kameraflug beim Start und beim Zaubern, mehr Weite bei Tempo, Ortsnamen beim Betreten, Sterne fliegen zur Anzeige. „Weniger Bewegung“ im Betriebssystem wird beachtet.
- **Minispiele** (`js/minilook.js`): 16 gerenderte Kulissen und 156 3D-Figuren (`minis/*.webp`, Lageplan `js/minisprites.js`), Titelkarte mit 3-2-1, Anzeige, Kombo und Schlussbild. Regeln, Punkte und Zufallsfolgen sind unverändert, dadurch passen Rekorde und Duelle weiter. Neu erzeugen: `NODE_PATH=$(npm root -g) node bunte-insel/tools/make-minis.cjs` (Modelle in `tools/mini-modelle.js`, Kulissen in `tools/mini-kulissen.js`). `?mgintro=0` überspringt die Titelkarte.
- **Oberflächen** (`texturen/oberflaechen.webp`, gemalt von `tools/make-oberflaechen.py`): 16 kachelbare Oberflächen mit Unebenheiten (Gras, Sand, Asphalt, Pflaster, Platten, Putz, Ziegel, Holz, Schindeln, Fels, Rinde, Laub, Metall, Stoff, Quader, Schnee). `BI.Batch` wählt beim Bauen passend zu Form und Farbe; von Hand über `b.mt = BI.TEX.fels`, glatt mit `b.mt = -1`, ganz ohne mit `new BI.Batch(1)`.
- **Grafikstufen 0–4** (`js/main.js`): Schärfe sinkt schrittweise, Schatten bleiben bis Stufe 2, Oberflächen bis Stufe 3; Laden und einzelne Hänger zählen nicht, und es geht auch wieder nach oben. Zum Prüfen: `?hq=1` alles, `?hq=2` Handy mit Schatten, `?hq=3` ohne Schatten, `?hq=0` einfach.
- **Sparstufe**: Stufe 3 nutzt einen eigenen kurzen Shader (`BI_LOW`) ohne Oberflächen-Texturen, damit auch schwache Geräte flüssig bleiben.
- **Töne** (`js/audio.js`): Schritte und Landung je Untergrund, Menütöne, Brandung, Wind, Vögel am Tag und Grillen in der Nacht, weichere Musik mit Raumklang.

## Held und Freunde
- **Jannis** (blonder Pilzkopf, Marvel-Shirt, braune Hose) ist die Spielfigur, auf Wunsch auch ein „Eigener Held“ (6 Farben × 6 Mützen). In seiner Hand hält er die **Fernsteuerung** für sein **rotes RC-Auto mit der 38**: Knopf „Fernsteuern“, dann lenkt er das kleine Auto per Joystick und bleibt selbst stehen.
- **Pappnase**, der orangefarbene Luftballon mit dem aufgemalten Gesicht, hängt an Jannis' Hand, schwebt im Spielzeugladen und taucht bei „Ballons“ frei auf (fangen = ⭐).
- **Blitz**, der Polizeihund (eigener Entwurf, Schäferhund-Look mit blauer Mütze): folgt Jannis, bellt („Wuff!“), spürt mit „Blitz such!“ Sterne auf, macht **Tricks** (Sitz, Pfötchen, Rolle, Männchen, Salto – alle fünf = ⭐⭐) und holt den Ball (**Apport**).

## Spielwelt
- **Laufen**, springen, „Hallo!“ rufen und **10 Fahrzeuge**: Auto, Motorrad, Polizei, Krankenwagen, Feuerwehr (Wasserstrahl), Bus, Traktor, Eiswagen (Lied), **Hubschrauber** (steigen/sinken, Ringe, Landeplatz) und das **Segelboot am Steg** (Segeltörn zu Bojen, nur am Steg aussteigen) – dazu der **Zug**.
- **Piratenschiff-Spielplatz** am Strand: Rampe hoch, über das Deck laufen, **Kanonen** abfeuern (Kugeln fliegen aufs Meer), **Schatztruhe** öffnen (+3 ⭐, füllt sich nach 90 s wieder), „Ahoi!“ rufen.
- **Schießbude** (kindgerecht): Spielzeug-Blaster (Schaumstoffpfeile, Wasserpistole, Saugnapf-Bogen) – es gibt **nur Attrappen** als Ziele (Zielscheiben, Holzenten, Pappgeister, Dosen, Ballons). Die Bahn ist eingezäunt mit Fangwand, gezielt wird nur nach vorn; **Herr Hannes** passt auf und erinnert an die Regeln. Sterne je nach Punkten, Rekorde werden gespeichert. Tippen/Klick oder Leertaste schießt, Maus/Pfeile zielen.
- **Rennen**: Joystick ganz nach außen (Handy) bzw. Shift (Tastatur). **Vorlesen**: 🗣️-Knopf liest Texte und Aufgaben mit der kostenlosen Browser-Stimme (Deutsch) vor; Tippen auf die Aufgabe wiederholt sie.
- **Mehr Leben**: ~55 Menschen inkl. Familien (Eltern + Kinder laufen zusammen) und spielenden Kindern, 9 fahrende und 14 geparkte Autos/Motorräder/Busse; auch fahrende Autos lassen sich mit E/✋ anhalten und nach dem Bremsen fahren. Weit entfernte Figuren und Fahrzeuge werden nicht gezeichnet.
- **Titelmenü**: bunter animierter Titelbildschirm mit *Spielen*, *Mitspielen* und *Mein Held*.
- **10 spielbare Helden** (Jannis, Mia, Leo, Fee Luna, Ritter Ben, Emma, Käpt'n Piet, Astronautin Zoe, Cowboy Tom, Koch Max) plus eigener Held, und **6 Haustiere** zur Wahl (Blitz, Bello, Mieze, Hoppel, Schnuffel, Rexi) – jeder Spieler hat sein eigenes, Freunde sehen es mit.
- **Mitspiel-Extras**: 💬-Zurufe (❤️ 😂 👍 🎉 🙌 🐾) über dem Kopf, **Abklatschen** (beide 🙌 in der Nähe → +1 ⭐ für beide), **gemeinsames Bauen** (Bauteile der Freunde erscheinen live, nur für die Sitzung, eigene Welt bleibt unverändert), **Fangen** (Berührung gibt den Fänger weiter, 90 s, Rangliste) und **Sterne-Wettlauf** (100 s, wer die meisten Sterne sammelt; Gewinner +5 ⭐). Start über 🎮 im Zuruf-Menü oder im Mitspiel-Fenster.
- **Mini-Spiele** (🎮 im Schnellmenü, allein oder mit Freunden – gleiche Ballons/Karten bei allen, Punkte werden verglichen, Sieger +5 ⭐): 🎈 Ballon-Pop, 🧸 Wackel-Wichtel, 🧩 Memory, 🧺 Sternenfänger (alles mit einem Finger, die 3D-Welt wird währenddessen nicht gezeichnet), 🗺️ **Schatzsuche** (heiß/kalt-Hinweise, allein oder als Wettlauf), 🙈 **Verstecken** (Sucher zählt bis 20, Bild dunkel), 🏃 **Fangen** und ⭐ **Sterne-Wettlauf**.
- **Mitspiel-Extras**: 💬-Zurufe (❤️ 😂 👍 🎉 🙌 🐾) über dem Kopf, **Abklatschen** (beide 🙌 in der Nähe → +1 ⭐ für beide), **gemeinsames Bauen** (Bauteile der Freunde erscheinen live, nur für die Sitzung – die eigene gespeicherte Welt bleibt unverändert).
- **💾 Spielstände**: 3 Speicherplätze im Browser (Titelmenü → „Spielstand wechseln“), automatisch gespeichert (alle 20 s und beim Schließen/Wegwischen), im Pausenmenü „Jetzt speichern“. Jeder Platz hat eigene Sterne, Held, Haustier, Kleidung, Bauten, Fotos, Bild und Sticker. Zum Sichern/Umziehen gibt es **Sicherungsdateien** (📤 speichern, 📥 laden, 🗑️ löschen mit Rückfrage). Alles bleibt lokal auf dem Gerät.
- **Kinder-Extras**: 🏅 **Sammelalbum** (18 Sticker für Dinge, die man ausprobiert), 📸 **Fotoapparat** mit Selfie-Countdown + **Fotoalbum** (speichern/löschen), 🎹 **Musik machen** (Klavier, Xylophon, Trompete, Trommeln – Freunde hören mit), 🎨 **Mal-Block** (das Bild hängt im eigenen Zimmer), 🦴🤗 **Haustier füttern/streicheln** (Freundschafts-Stufen), ⏰ **Pausen-Erinnerung** für Eltern (Pausenmenü) und drei **Lern-Spiele mit Sprachausgabe**: 🔢 Zahlen-Zauber, 🌈 Farben-Quiz, 🐮 Tierstimmen.
- **🌻 Garten** hinter jeder Wohnung (Hintertür im Kinderzimmer): 6 Beete, 8 Pflanzen (Karotte, Tomate, Mais, Kürbis, Erdbeere, Sonnenblume, Tulpe, Rose) – säen, gießen (wächst schneller), ernten (+⭐, Vorrat). Die Pflanzen wachsen auch weiter, wenn das Spiel zu ist.
- **🚜 Bauernhof**: zwei Felder zum **Mähen** mit Traktor, **Mähdrescher** oder **Aufsitzmäher** (Heuballen, Feld wächst nach), **Streichelzoo** (Schwein, Ziege, Pferd, Huhn, Hase, Esel, Enten + die Kühe/Schafe) – Tiere streicheln, mit Gemüse aus dem Garten füttern, im **📖 Tierbuch** entdecken (mit Sprachausgabe), Eier sammeln. **Bauer Heinz** stellt 4 Aufgaben (Eier, Felder, Gemüse liefern, Tiere füttern).
- **🏊 Freibad**: Schwimmbecken + Planschbecken (Schwimmen/Waten), 2 **Wasserrutschen**, **Sprungturm**, Eis-Kiosk, Umkleiden (= Kleiderschrank), Bademeister Herr Fischer.
- **🏗️ Mehr Sims-Teile** beim Bauen: neue Reiter „Bauernhof“ (Heuballen, Futtertrog, Hühnerstall, Scheune, Vogelscheuche, Hochbeet, Ziehbrunnen, Heuwagen, Briefkasten) und „Sommer“ (Sonnenliege, Sonnenschirm, Grill, Hängematte, Sandkasten, Schaukel, Gartenzwerg, Lagerfeuer, Picknickdecke, Vogelhaus, Eisstand).
- **Wohnblock „Haus Sonnenschein“** (Norden, 🏠 auf der Minikarte, Schnellmenü-Knopf „Nach Hause“): 4 Wohnungen mit Wohnzimmer (Mama & Papa zum Reden), Kinderzimmer mit **Bett zum Schlafen** (Nacht → Morgen) und **Kleiderschrank zum Umziehen** (Held, Mütze/Zubehör, Haustier). Über der Tür steht, wer dort wohnt (im Mehrspielermodus je ein Zuhause pro Spieler).
- **Häuser betreten**: Unter einem Dach (eigene Bauten und Wohnungen) verschwindet das Dach und die Kamera schaut steiler von oben ins Zimmer.
- **Mitspielen** (bis 4 Geräte, Handy ↔ Handy ↔ Laptop/Fernseher): Ein Gerät wählt „Neues Spiel eröffnen“ und bekommt einen 4-stelligen **Code** plus **QR-Code** (Handy-Kamera öffnet den Beitritts-Link). Die anderen tippen den Code ein (große Buchstabentasten) oder scannen den QR-Code. Man sieht die Freunde live (laufen, tanzen, Fahrzeuge) in derselben Welt, jeder wählt ein Tier-Symbol als Namen. Technik: WebRTC direkt zwischen den Geräten (PeerJS, nur zum Verbindungsaufbau wird der kostenlose öffentliche PeerJS-Server genutzt; die Bibliotheken werden erst beim Öffnen von „Mitspielen“ geladen). Gesendet werden nur Position/Fahrzeug/Gesten, 10× pro Sekunde. Menschen und Tiere der Welt sind pro Gerät eigen.
- **🧑 Eigener Name & Charakter**: im Menü „Mein Held“ Name eintippen (erscheint über dem Kopf, in Begrüßungen und im Mehrspieler) und beim „Eigenen Helden“ Haut, Haare, Frisur, Hose, Shirt, Mütze wählen. Aus dem Spiel geht es über ❚❚ → „Zurück zum Hauptmenü“ (speichert vorher).
- **🧭 Wohin?** (Wegweiser-Knopf): Ziel wählen, Pfeil + Leuchtsäule + Minikarte zeigen den Weg. **👪 Eltern-Bereich** (Pause → 1,5 s halten): Lautstärke, Mitspielen sperren, Sparmodus, Jahreszeit, Pausen-Erinnerung.
- **🌦️ Wetter & Jahreszeiten**: Sonne, Wolken, Regen (plätschert, Pflanzen wachsen schneller), im Winter Schnee, Herbstlaub-Farben; nach dem Regen ein 🌈 **Regenbogen** mit Bonus-Sternen. Jahreszeit automatisch nach Datum oder von den Eltern gewählt.
- **🍳 Hofküche** neben dem Hofladen: aus Ernte, Eiern und **Milch** (Kühe melken 🥛) Marmelade, Suppe, Kuchen und Popcorn kochen und an Bauer Heinz verkaufen. Der Streichelzoo hat jetzt auch **Kühe und Schafe**.
- **🎁 Tagesgeschenk** (Sterne, mehr bei Serie), **Sticker-Belohnungen** (Partyhut, Zauberhut, Krone, Umhang, Feenflügel), **📸 Foto-Aufgaben** („Fotografiere ein Pferd“ …).
- **🛋️ Zimmer einrichten** (Spielkiste im Kinderzimmer): Tapete, Teppich, Bettwäsche, 4 Deko-Plätze, Wand-Deko.
- **🚲 Fahrrad & 🛴 Tretroller** (leise, mit Klingel) und **⛺ Camp** mit Lagerfeuer: Geschichten zum Vorlesen, Marshmallows.
- **Mehrspieler**: 🎂 **Geburtstagsparty** (Kuchen, Konfetti, gemeinsamer Tanz, Sterne für alle in der Nähe) und **🏠 Besuchen** (zur Wohnung eines Freundes).
- **🥊 Kampfarena** (Nordosten, Kampfmeister Kai): **Duell wie bei Tekken** gegen Ninja Nele, Sumo Sam oder Roboter Rudi (Seitenkamera, 2 Gewinnrunden, Schlag 👊 / Tritt 🦵 / Spezial ✨ / Block 🛡️, Tasten J K L H) und **Monster-Wellen** (5 Wellen, Boss Riesen-Glibbi). **🌲 Wald-Insel** (hinter der Rätsel-Insel; das 🌀 Waldtor im alten Verbotenen Wald im Norden führt hin): freier Kampf gegen kleine Monster (Glibbi, Stachli, Pilzling), Herzen ❤️ und Energie-Kristalle 💎 als Beute, alle 10 Monster erscheint der **Waldgeist**. Mit **HP und EP**, ohne Blut (besiegte Monster verpuffen in Sterne, wer müde wird, wacht am Eingang auf). **Nur in diesen beiden Bereichen wird gekämpft** – überall sonst gibt es keine Kampf-Knöpfe.
- **🎈 Pappnase** lässt sich im Kleiderschrank oder im Schnellmenü an- und ablegen.
- **🧑 Charakter-Editor** vor dem ersten Start (und im Menü „Mein Held“ / im Kleiderschrank): Name, Haut-/Augenfarbe, Mund, Sommersprossen, 11 Frisuren + Haarfarbe, Oberteil/Hose/Kleid/Latzhose, Streifen, Aufdruck, Schuhe, Mütze, Brille/Rucksack/Umhang/Flügel, Größe, Haustier – mit Live-Vorschau.
- **🚂 Zug fahren**: am Bahnsteig den Knopf „Zug fahren“ drücken – der Zug fährt vor und man steigt als Lokführer ein. Autos stehen nie auf den Schienen (falsch abgestellte werden neben die Strecke gesetzt).
- **🔊 Echte Tierstimmen & Effekte**: Kuh, Schaf, Ziege, Schwein, Huhn, Pferd, Esel, Hund, Katze, Ente + Treffer-/Münz-/Tür-Geräusche als kleine MP3 (~180 KB, `sounds/`, alle CC0/Public Domain, ohne API-Schlüssel, Quellen in `sounds/LICENSES.txt`). Fehlt eine Datei, spielt das Spiel den erzeugten Ersatzton. Helle Klänge haben ein kleines Echo.
- **🖼️ Schöneres Bild ohne mehr Last**: weiche eingebrannte Schatten unter Bäumen/Häusern (1 Zeichenaufruf), glitzernde Wellen auf dem Wasser, Sonne am Himmel, Wiesenflecken, Blumen und Grasbüschel (Instanzen), Büsche mit Blüten an den Häusern, Vögel und Schmetterlinge. Grafik „Automatisch“ beginnt auf Handys mit angepasster Auflösung und regelt bei Ruckeln schneller nach; auf stärkeren Geräten kann sie wieder schärfer werden. Im Eltern-Bereich: **Grafik Automatisch / Scharf / Sparsam**. Sparmodus: weniger Blumen, keine Vögel/Schmetterlinge.
- **🎯 Kein Flackern, Figuren auf dem Boden**: Bodenbeläge (Wiese, Wege, Plätze, Straßen, Markierungen bis 20 cm) werden von unten nach oben „gemalt“ (zuerst gezeichnet, Tiefentest „immer“, nach Höhe sortiert) statt per Polygon-Offset getrennt – nichts flackert mehr, und der Boden malt sich nicht mehr über Füße, Reifen und Wände. `W.groundY` kennt dazu die Oberkante der Beläge (Höhenkarte `W.deco`, 0,5-m-Raster), Figuren und Autos stehen auf Gehweg und Straße statt darin. Zum Vergleichen: `?zl=0` (alte Schichten). Auflösung „Automatisch“ wird nie gröber als der Bildschirm selbst (Handy/Tablet ≥ 1, PC/TV ≥ 0,85) und erst unter ~28 Bildern/s abgesenkt.
- **🧍 Menschlichere Figuren**: runde Arme und Beine mit Händen und Schuhen, Schultern und Hals, Augen mit Weiß/Iris/Glanzpunkt, Augenbrauen, Nase, Ohren, Lächeln, längere Beine.
- **🏙️ Stadtviertel (Erweiterung)**: eigene Insel im Norden, über eine **Brücke** (zu Fuß, mit dem Fahrrad oder Auto) erreichbar – die Hauptinsel bleibt unverändert. Mit Stadtbrunnen, Hauptstraße, Querstraße, Skyline und Uhrturm, Passanten und Familien. **Alle Häuser dort sind begehbar** (Tür, Dach verschwindet drinnen): Bett zum Schlafen, Fernseher mit Witz, Bücherregal/Klavier, Kühlschrank (Apfel/Saft), Pflanze gießen – und Bewohner, die etwas erzählen. **Einkaufsstraße mit 8 Läden**: Supermarkt, Bäckerei, Blumenladen (Strauß zum Verschenken), Apotheke (Heil-/Energietränke für den Wald), Café, Bücherei (Märchen vorlesen), Tierhandlung, Kleiderladen (Wikingerhelm, Zylinder, Kopfhörer … Schal, Fliege, Medaille). Eingekaufte Zutaten kann man in der Hofküche zu **Pfannkuchen, Pizza, Obstsalat, Sandwich** verarbeiten. Der **Spielzeugladen** hat jetzt mehr: Skateboard 🛹 und einen Reiter **Zimmer** (Keyboard, Rakete, Dino, Ritterburg, Rennauto, Regenbogen- und Sternen-Wand für „Mein Zimmer“).
- **Zug-Simulation**: 4 Bahnhöfe auf dem Schienenring, Tempolimit vor den Bahnhöfen, genau am Schild halten, Türen öffnen, Fahrgäste steigen ein, Tacho/Fahrgast-Anzeige, Bonussterne für genaues Halten ohne Rasen. Ohne Fahrer hält der Zug selbstständig an allen Bahnhöfen. **Ego-Kamera** (📷) in jedem Fahrzeug.
- **Einsätze** je Fahrzeug (Streife, Notruf mit Krankenhaus, Feuer löschen, Bus, Eis, Taxi, Kurier, Heu, Rundflug, Zugfahrt) und **Sterne** (werden gespeichert).
- **Spielzeugladen** (begehbar, Regale voller Spielzeug, Verkäuferin Frau Bunt) mit 3 Reitern: **Mützen** (Krone, Hasen-, Bären-, Katzenohren, Cap, Piraten-, Zauber-, Koch-, Party-, Cowboyhut, Helm), **Zubehör** (Sonnenbrille, Augenklappe, Rucksack, Teddy, Umhang, Feenflügel) und **Spielzeug** (Drachen an der Hand, **RC-Hubschrauber** mit Fernsteuerung) gegen Sterne.
- Stadt, Krankenhaus mit Landeplatz, Polizei, Feuerwehr, Park mit Spielplatz, Farm mit Tieren, See mit Enten, Strand, Leuchtturm, **Tag/Nacht**, Minimap.

## Wie in großen Online-Spielwelten
- **Die Inselreise** 📖 (Spielablauf): Bürgermeisterin Rosi führt in **8 Kapiteln** über die Insel – 🏝️ Ankommen → 🚗 Unterwegs → 🏠 Zuhause → 🚜 Bauernhof → 🛍️ Im Ort → 🗺️ Abenteuer → 🛡️ Mutprobe → 🎉 Spaß-Tag, danach das große **Insel-Fest** (+20 ⭐, Sticker 🏆 „Inselheld“). Jedes Kapitel hat 3 kleine Ziele; oben zeigt eine Kachel immer das **nächste Ziel** (antippen = Kapitel-Fenster mit „👣 Weg“-Knöpfen, auch über 🧭 → „📖 Die Inselreise“). Pro Ziel +1 ⭐, pro Kapitel +5 ⭐. Nichts wird gesperrt – frei erkunden geht immer; schon Geschafftes wird beim Start automatisch abgehakt.
- **Himmels-Parcours (Obby)** 🏁: Startkreis am Boden (🧭 → „Himmels-Parcours“). Der Knopf **Parcours** bringt dich zu schwebenden Plattformen: Trittsteine, schmaler Balken, **Drehbalken** zum Drüberspringen, Treppe, Zickzack. Fällst du, geht es zum letzten **Checkpoint 🚩**. Am Ziel gibt es Sterne und eine **Bestenliste** (Top 3 Zeiten, gespeichert). Hoch oben gibt es keine Hindernisse am Boden, daher funktioniert er überall. Im Parcours gibt es den **Doppelsprung für alle** (in der Luft nochmal springen), die Treppe ist flach, und überall gilt: **Sprung kurz nach der Kante** und **vorgemerkter Sprung** kurz vor der Landung. Der Sprungknopf macht zu Fuß nicht mehr automatisch schneller.
- **Kino & Autokino** 🎬🚗 (🧭 → „Kino & Autokino“, im Westen des Ortes): ein richtiges **Kino** mit Eingang und Popcorn-Wagen und direkt daneben ein **Open-Air-Autokino** mit Riesen-Leinwand und Parkplatz („Dein Platz“). Beide öffnen eine Film-Auswahl: **🎞️ Filme** (6 kostenlose Kinderfilme) und **📺 Serien** (Sandmännchen, Maus, Paw Patrol, Caillou, Bluey …) als Kacheln – ein Tipp und der Film läuft im eingebetteten YouTube-Player (youtube-nocookie, Esc/„Hinausgehen“ stoppt ihn, Spielmusik ist solange aus). Alle IDs sind geprüft (öffentlich + einbettbar). **🔍 Suchen** ist eine echte YouTube-Suche (Data API v3, immer `safeSearch=strict`, nur einbettbare Videos) und schaltet sich erst ein, wenn Eltern im **Eltern-Bereich** („Noch 5 Min“ gedrückt halten → 👪) einen kostenlosen API-Schlüssel eintragen; der Schlüssel bleibt nur auf dem Gerät (nicht im Spielstand/in der Cloud). Ohne Internet bleiben die Kacheln leer/dunkel, das Spiel läuft normal weiter. Sticker 🍿 „Kino-Fan“.
- **Emotes & Schnell-Chat** 🎭 (Schnellmenü 🎉 → „Emotes & Chat“): Winken, Jubeln, Lachen, Tanzen, Verbeugen, Salto, Schlafen, Zeigen, Muskeln – plus feste, freundliche Sätze in einer Sprechblase (keine freie Texteingabe, kindersicher). Mitspieler sehen beides.
- **Gadgets** 🚀 (Schnellmenü 🎉 → „Gadgets“): mit Sternen kaufen und anlegen – **Doppelsprung** 🦘 (10 ⭐), **Hoverboard** 🛹 (25 ⭐, schneller), **Jetpack** 🚀 (40 ⭐, Sprung + Knopf halten = fliegen, Tank lädt am Boden). In Parcours sind sie aus.
- **Eigener Parcours** 🏁: Bauen → Reiter 🏁: Start 🚩, Checkpoint ⛳, Lava 🌋, Hürde 🧱, Sprungpilz 🔼, Ziel 🏁. Auf den Start laufen = Zeit läuft; Lava setzt zum Checkpoint zurück; am Ziel Bestzeit (Top 3) und – mit mindestens 3 Hindernissen und etwas Länge – Sterne (höchstens alle 2 Minuten).
- **Tagesaufgaben** 📅 (Schnellmenü → „Aufgaben & Haustiere“): jeden Tag 3 neue Aufgaben (Sterne sammeln, reden, fahren, Bäume hauen, Spielgeräte, Parcours, Emotes), Sterne pro Aufgabe, Extra-Bonus für alle drei und eine 🔥 **Serie** über mehrere Tage.
- **Haustier-Eier** 🥚: Eier mit Sternen kaufen (Ei 30 ⭐, Goldenes Ei 100 ⭐), 14 Tiere in 4 Seltenheiten (Gewöhnlich bis Legendär), Sammlung, Tier anlegen = es hüpft mit und bringt **Bonus-Sterne** beim Sammeln (10 bis 55 %).
- **Bonbon-Fabrik** 🍭: 4 Maschinen kaufen und ausbauen (Zuckerwatte, Lutscher, Schoko, Eis), Bonbons entstehen beim Spielen, Lager erweitern, 25 🍬 = 1 ⭐ verkaufen.
- Schon vorhanden: eigener Avatar, Freunde/Mitspielen, Abzeichen (Sticker), Bauen, Haustiere, Läden, Tagesgeschenk.

## Freizeitpark 🎡 (Erweiterung im Osten)
Eigene Insel hinter einer Brücke (🧭 → „Freizeitpark“): Eingangstor, Promenade mit Lichterketten, Platz mit Brunnen und Besuchern.
- **Park-Tycoon** 🎢 (`js/tycoon.js`): am **Park-Büro** (Häuschen am Eingang) wird der Baumodus gestartet. Auf einem 2-m-Raster lassen sich **Wege**, **Buden** (Zuckerwatte, Popcorn, Eis, Limo), **Toiletten**, **Mülleimer** und **Deko** (Bank, Baum, Blumen, Laterne, Brunnen) frei setzen, **verschieben** und **verkaufen** (60 % zurück). Platz am Brunnen, Promenade, Autoscooter und Büro bleiben gesperrt; große Dinge dürfen nicht auf Wegen stehen.
- **Fahrgeschäfte** frei platzierbar: **Karussell** 🎠 (Start-Ausstattung), **Kettenkarussell** 🪢, **Riesenrad** 🎡, **Achterbahn** 🎢 (sehr groß: passt zunächst nur an die Nordkante bei x≈288, z≈−5 – oder nach dem Abräumen von Wegen in den Süden). Einsteigen wie bisher mit dem Hauptknopf, mit 🚪 jederzeit absteigen. Das Kettenkarussell, das Riesenrad und die Achterbahn müssen erst **erforscht** werden.
- **Erreichbarkeit:** Buden und Fahrgeschäfte bringen nur Einnahmen, wenn ein Weg vom Platz am Brunnen bis zu ihnen führt (sonst Warnschild). **Gäste** laufen auf den Wegen, **Müll** entsteht (Obergrenze 24), wird beim Drüberlaufen eingesammelt oder vom erforschten Hausmeister; Sauberkeit zählt zur **Parkbewertung** (bis 5 Sterne).
- **Münzen 🪙, Forschung 🔬, 13 Park-Missionen** (Tafel am Büro, auch im 📋 Aufgaben-Log); Kapitel 9 „Parkdirektor“ der Inselreise, 4 neue Sticker. Gespeichert in `save.tycoon` (kaputte Spielstände werden repariert).
- **Autoscooter** 🚗: vier Wagen in der Halle, einsteigen und rempeln (fest, nicht verschiebbar).
- Fahrten sind gratis; pro Attraktion gibt es höchstens alle 45 Sekunden +1 ⭐ (Buden und Fahrgeschäfte bringen zusätzlich Münzen 🪙).
- Test: `BASE=http://localhost:8080 THREE=…/three.min.js node bunte-insel/tests/tycoon.mjs` (`DEBUG=1` zeigt Rohwerte).
- Sparsam: Boden und Wege in Sammel-Meshes, nur drehende Teile sind eigene Objekte, Gondeln als eine Instanz-Gruppe.


## Verbindung zum ZOTIK-Spiel 💠⇄🏝️
Die beiden Spiele (liegen nebeneinander: `zotik/` und `bunte-insel/`) sind verbunden:
- **Bunte Insel → ZOTIK:** Auf der Zotik-Insel (Lunaris) steht in der Mitte des Weltentor-Platzes das **Tor zum Zotik-Spiel** (Knopf „🌀 Ins Zotik-Spiel reisen“, zur Sicherheit erst eine Rückfrage, dann Wechsel; auch im 🧭-Menü unter Spiele). Der Fortschritt wird vorher gespeichert.
- **ZOTIK → Bunte Insel:** Im Zotik-Spiel gibt es ein grünes **Tor zur Bunten Insel** neben dem Weltentor in Lunaris (Dialog „Hinüberreisen / Noch nicht“) und den Knopf **🏝️ Bunte Insel** im Titel- und im Spielmenü.
- **Rückkehr:** Die Adresse trägt `?from=zotik` bzw. `?from=bunteinsel`; die Bunte Insel setzt dich dann am Tor in Lunaris ab (einmalig +2 ⭐), die Adresse wird bereinigt. Test: `tests/verbund.mjs`.

## Sprechblasen & Kontext-Knöpfe 💬
Figuren sprechen jetzt im **Rollenspiel-Textfeld** unten (Porträt, Name, Text, „▶ weiter“; Tippen schließt, sonst verschwindet es von selbst; `js/dialog.js`). Die drei Aktionsknöpfe zu Fuß zeigen **nur, was gerade möglich ist** (A = wichtigste, X = „Baum hauen“ nur am Baum, sonst die zweite, Y = die dritte, z. B. „Reden“, wenn zugleich Auto oder Tür in der Nähe sind); ohne Aktion sind sie weg (kein „Hallo“/„Hauen“ mehr ständig). Taschi-Heilhaus und Fangladen sind begehbar (Andenken, Hinweise aufs Portal). Tests: `tests/dialog.mjs`, `tests/buttons.mjs`.

## Taschi-Land 🌀 (Insel im Osten) – Portal zum Taschi-Spiel
Die Taschi-Funktionen (Fangen, Kämpfen, Begleiter, Fanggras in allen Welten, 🔴-Knopf, „Taschis an/aus“) sind aus der Bunten Insel entfernt – die Taschis haben ihr eigenes easygames-Spiel **Taschi** (`../taschi/`). Taschi-Land bleibt als Insel (Statue, Labor, Heilhaus, Fangladen, Arena, Lager mit **Heißluftballon** als Fahrzeug). Mitten in der Arena steht das **Taschi-Portal** (Steinbogen mit wirbelnder Scheibe und Lichtsäule): Aktion-Knopf → Rückfrage „Ins Taschi-Abenteuer reisen?“ → Spielstand wird gespeichert, dann öffnet sich das Taschi-Spiel auf demselben Gerät (lokaler Link, offline-fähig in der App). Professor Ulme, Schwester Hanna und Kai erklären den Umzug. Inselgeschichte „Das Portal der Taschis“ (3 Akte), Sticker 🌀 Portal-Finder und 🚀 Portal-Reisender, Code `TASCHIMEISTER`. Alte Spielstände mit Taschi-Team laden unverändert (`save.taschi` bleibt gespeichert). Dateien: `js/taschi.js` (Insel), `js/taschi-game.js` (Portal, Personen). Test: `tests/taschi.mjs`.

**Echte Taschis & KayKit-Trainer (11/2026):** 18 Taschis aus dem Taschi-Spiel (dieselben Modelle: Quaternius *Ultimate Monsters*, CC0; gebacken in `models/taschis.bin`, ≈ 360 KB, erst in der Nähe geladen über `BI.Deko.pack`) laufen, hüpfen und schweben frei über Taschi-Land; Aktion = streicheln (Aufgabe „5 verschiedene Taschis streicheln“, `ta_freunde`). Vier Trainer im KayKit-Look spazieren mit Partner-Taschi und erzählen. Optik wie im aktuellen Taschi-Spiel: **Taschi-Kapsel** (`BI.kapsel`, `js/taschi.js`) statt Ball an Statue, Starter-Tisch, Labor und Arena-Tor. Test: `tests/taschi.mjs`.

## KayKit-Figuren 🧍 (`js/figuren.js`)
Alle Figuren (`BI.makeChar`) haben Körper, Arme und Beine aus den **KayKit Adventurers 2.0** (Kay Lousberg, CC0; `models/figuren.bin`, ≈ 290 KB, 6 Schnitte: Abenteurer, Waldläufer, Ritter, Recke, Magier-Robe, Kapuze) – aber angepasst: Farben je Figur (Hemd, Hose, Schuhe, Haut, Handschuhe, Regenbogen) per Farbklassen-Umfärbung, Kopf, Gesicht, Frisur, Hut und Zubehör bleiben aus der Insel (Rosi, Heinz & Co. bleiben erkennbar). Schnitt automatisch aus dem Aussehen (Kleid → Robe, kräftige Statur → Recke, Rüstung/Umhang → Ritter …) oder fest mit `kk: 'ro'|'ra'|'kn'|'ba'|'ma'|'rh'`; `classic: true` oder `?kk=0` = alte Figuren. Kommt die Datei erst nach dem Bau an, werden die Figuren an Ort und Stelle umgebaut (gleiche Gruppen). Test: `tests/characters.cjs`.

## Konsolen-Gefühl 🎮 (PlayStation, Switch, Xbox, Touch, Tastatur)
- **Controller** (`js/gamepad.js`): Art wird erkannt (PlayStation ✕○□△, Nintendo Switch mit A rechts = Bestätigen, Xbox/PC) oder im Insel-Handy gewählt. Tastensymbole an den Bildschirm-Knöpfen und eine **Hinweisleiste** unten („✕ Einsteigen · ○ Springen · R2 Rennen · OPTIONS Menü“). **Alle Tasten**: linker Stick laufen/fahren, rechter Stick Kamera, L3 Rennen umschalten, R2 Rennen halten (im Fahrzeug Gas/L2 Bremse), R3 Kamera hinter die Figur, L2 Kamera-Abstand, L1 Ego-Kamera, R1 Rucksack, Steuerkreuz ↑Wohin ←Spaß →Tasche ↓Aufgaben, OPTIONS/+ und PS/Home Insel-Handy, SHARE/− Aufgaben, Touchpad/Aufnahme Karte. In Menüs: Markierung mit Stick/Steuerkreuz, rechter Stick blättert, L1/R1 wechseln Seiten/Reiter. **Vibration** bei Sternen und Aktionen (abschaltbar). Unbekannte Pads: Einrichtungs-Assistent.
- **Controller – alles erreichbar** (Test `tests/gamepad2.mjs`): **Select/−/SHARE/VIEW** legt eine Markierung über alle Bildschirm-Knöpfe (Steuerkreuz/Stick wählt, A drückt, B fertig). **Kampf:** A Schlag, X Tritt, Y Spezial, R1 halten = Block, B Springen, ◀ Heiltrank, ▶ Energietrank, ▲ Ausrüstung, ▼ Aktion. **Bauen:** Stick = Bau-Zeiger, A bauen, X weg, Y drehen, L1/R1 tiefer/höher, L2 zurück, R2 Farbe, B fertig. Sprechblasen: A weiter. Fenster ohne eigene Menü-Meldung (Tasten belegen, Portal-Frage …) werden automatisch zu Menüs, B nimmt „Fertig/Zurück/Schließen“. Tastensymbole an allen zugeordneten Bildschirm-Knöpfen je Controller (Xbox-Pads werden nicht mehr als PlayStation erkannt).
- **Insel-Handy** (`js/konsole.js`, Pause-Menü): Handy im Inselstil mit Uhrzeit, Tag, Sternen und 12 App-Kacheln (Weiter, Wohin?, Aufgaben, Tasche, Spaß, Bauen, Karte, Handbuch, Online, Speichern, Einstellungen, Titelbild). **Einstellungen-App** mit Reitern 🎮 Steuerung (Touch-Stick/Wischen, Controller-Art, Vibration, Tasten-Hinweise, Tasten belegen) · 🖼️ Bild & Ton (Grafik Automatisch/Scharf/Sparsam, Musik, Geräusche, Vorlesen, Tag & Nacht) · 🌍 Spiel (Freie Welt/Story, Spielstand, Code, Fehler melden) · 👪 Eltern (Pausen-Erinnerung, Eltern-Bereich). ⚙️ im Spiel öffnet direkt die Einstellungen. Touch und Tastatur bleiben unverändert.

## Echte 3D-Modelle 🌳 (frei, CC0)
`js/deko.js` lädt **eine** kleine Datei `models/deko.bin` (≈ 156 KB, 21 Modelle, ≈ 10 000 Vertices; gebacken mit `bunte-insel-src/bake-models.mjs` aus `bunte-insel-src/models-src/`): Kenney Nature Kit (Eiche, dicker Baum, Herbstbaum, Kiefern, Büsche, Blumen, Felsen, Stumpf, Stamm) und KayKit Dungeon Pack (Säulen, verzierte Säulen, Wandfackel, Banner, Fass, Kisten, Kerzen, Goldtruhe) – beide **CC0**, Nachweise in `models/LIZENZEN.md`. Die 190 Bäume der Hauptinsel werden zu echten Baum-Modellen (Fällen/Wackeln bleibt), auf allen Inseln liegen Felsen, Büsche, Blumen, Stümpfe und Stämme; die **Rätsel-Insel** bekommt einen Säulenweg, Torsäulen mit Fackeln am Prüfungsturm, Fässer und Kisten an der Schmiede, Kerzen am Kapsel-Schrein und Banner am Dorfplatz; das **Taschi-Portal** steht zwischen verzierten Säulen mit Bannern. Instanz-Gruppen je 120-m-Kachel (wenige Zeichenaufrufe), weit weg ausgeblendet, im Sparmodus halb so viel Streu-Deko. Fehlt die Datei, bleiben die bisherigen Formen. Zum Vergleichen: `?deko=0`.

## Gemütlich-Optik 🌸 und einfaches Fahren 🚗
- `js/gemuetlich.js` (`BI.Cozy`): weiche, runde Bäume (Laubkronen aus Kugelbüscheln, runde Tannen-Etagen, Blütenbäume), Büsche mit Blüten, bemooste runde Felsen und Blumengruppen ersetzen die kantigen Modelle aus `deko.bin` (gleiche Größe und Instanz-Gruppen). Grasbüschel im Wind rund um den Spieler und Blumenwiesen auf der Hauptinsel, wärmeres Licht. `?cozy=0` = alte Optik.
- Fahren mit Touch-Stick, Controller oder Handy-Controller: **Lenkung „Einfach“** (Standard) – Stick in die Richtung schieben, in die man fahren will; ganz nach unten bremst und fährt dann rückwärts. Tastatur und „Lenkung: Klassisch“ (⚙️) lenken wie früher. Bus wendiger, Kamera folgt beim Fahren schneller, an Wänden gleitet man entlang statt hängen zu bleiben. Test: `tests/fahren.mjs`.

## Hauptgeschichte „Das Fest der Welten“ 📖 (nur Story-Modus)
- Eine durchgehende Geschichte in 27 Kapiteln: erst die **Inselreise** (9 Kapitel mit Bürgermeisterin Rosi, Insel-Fest), dann **eine Inselgeschichte je Welt** in fester Reihenfolge (`BI.STORY_ISLES`, von nah nach fern: Stadtinsel → Fellretter-Bucht → … → Prisma-Archipel). Jede geschaffte Welt bringt ein 🌟 Weltenlicht, das zur nächsten Welt hinüberstrahlt; Rosi erzählt das und zeigt den Weg.
- Story-Modus: Nach der Inselreise öffnet die geschaffte Geschichte einer Welt die nächste (`storyPath` in main.js, `G.path` in storymode.js). Die alten Sticker-Aufgaben am Glasschild bleiben als zweiter Weg, nichts wird neu gesperrt.
- Oben steht immer genau ein Ziel: „Kapitel n/27 · …“ (Inselgeschichte der Welt, auf der man steht → Inselreise → nächste Welt). Die Hof-Aufgabe verdrängt die Geschichte nicht mehr.
- **Freie Welt:** alles offen, keine Kapitel oben, keine Story-Ansagen und kein Weiterleiten; vor Ort zeigt der Chip nur die Inselgeschichte der Welt (freiwillig) oder die Hof-Aufgabe. Fortschritt zählt still mit. Test: `tests/hauptgeschichte.mjs`.

## Story mit rotem Faden 📖
Die Inselreise hat jetzt einen Zusammenhang: Bürgermeisterin Rosi bereitet das **große Insel-Fest** vor, und jedes Kapitel ist ein Schritt dahin (Einladungen verteilen, Gäste empfangen, Essen vom Hof, Ort schmücken, Holz für die Bühne, Feuerwerk vom Schiff, Attraktionen testen, Fest im eigenen Freizeitpark). Rosi erzählt jedes Kapitel im Dialogfeld mit Porträt (vorgelesen), Bewohner sprechen vom Fest und geben einen Tipp zum nächsten Ziel. Nach dem Fest führen die Inselgeschichten der anderen Welten weiter.

## Wunsch-Insel 🌠 (hinter dem Schlüsselreich)
Lange Holzbrücke an der Westküste des Schlüsselreichs (🧭 → „Wunsch-Insel“). Strand mit Palmen, Hütte mit Hängematte, großer Baum mit Versteck, 3 **Wunschfrüchte** + geheimes Zeichen, **geheime Schlucht** (Kristall wecken, 5 Wandzeichen in der richtigen Reihenfolge → Tor + **Wunschschlüssel**), **Floß** aus 6 Teilen (Bauplatz, Probefahrt zur Boje, Fahrzeug „Floß“), **Aussichtsturm** zum Hochklettern mit Fernrohr, 3 Truhen, 5 Sternscherben und Holzsteg-Abkürzung, **Einbruch der Dunkelheit** (Hängematte: Sonnenuntergang → Nacht, 40 s gegen Schattenwesen) und die **Schattenarena** (3 Runden mit Krabblern, Springern, Schützen, Wirblern; Endgegner **Umbra** mit Panzer – nur betäubt, wenn er beim Sturmangriff gegen einen Pfeiler rennt). Kampf: ⚔️ (J) mit 3er-Kombo, 🌀 Ausweichen (K), ✨ Lichtwelle (L). Figuren Kira und Silvan geben Hinweise. Geheimcode `WUNSCHSTERN`. Dateien: `js/wunsch.js`, `js/wunsch-game.js`, Fahrzeug `floss` in `js/vehicles.js`. Test: `tests/wunsch.mjs`.

## Wald-Insel 🌲 (hier wird gekämpft, hinter der Rätsel-Insel)
Holzbrücke an der Nordküste der Rätsel-Insel (`js/wald.js`, R=100). Kampf wie im Rollenspiel: **Kampfstufe** (Erfahrung aus besiegten Monstern, mehr Herzen und Schaden), **Ausrüstung** (`js/ausruestung.js`: Stock, Schwert, Sternenbogen mit Pfeilen, Donnerhammer mit Schockwellen-Tritt, Funkelstab, Holz-/Kristallschild, Herz-Amulett, Tränke) – zu kaufen bei Waldhändlerin Fenja, Rurik (Lunaris) und Kampfmeister Kai. Sicheres **Waldlager** mit Heilquelle, fünf **Lichtungen** mit Monstern aus Rätsel-Insel, Schlüsselreich, Zotik, Trickfilm-Wüste und Schwammi-Bucht; nach 8 Monstern erscheint der Wächter der Lichtung. Spielstand: `save.gear`, `save.wald`, `save.fight.xp`. Test: `tests/wald.mjs`.
- **Alter Verbotener Wald (Hauptinsel)** ist friedlich: sein **🌀 Waldtor** beamt zur Wald-Insel (im Story-Modus erst, wenn die Rätsel-Insel offen ist; Rätsel-Insel braucht dafür den Arena-Sticker „Kämpfer“ statt „Waldläufer“). Rückweg: Tor am Inselrand. Der **Waldgeist** erscheint nach 10 Monstern zwischen den Lichtungen.
- **Im Kampf**: Knopf **🎒 Ausrüstung** legt Waffe/Schild/Amulett an (Kaufen nur bei Fenja), Ausfallschritt zum Ziel, gelber Zielring, jeder 3. Schlag in Folge = 💥 Kombo, Schadenszahlen; Monster greifen nicht an, solange das Ausrüstungs-Fenster offen ist.

## Fußball-Arena ⚽ (Erweiterung im Südwesten)
Kleine Insel über eine Brücke (🧭 → „Fußball-Arena“) mit einem richtigen Fußballplatz: Rasenstreifen, Linien, zwei Tore mit Netz, Banden mit Eingangslücke, Flutlicht, Tribüne und Anzeigetafel (🔵 Blau : Rot 🔴, Ost-Tor zählt für Blau, West-Tor für Rot).
- **Dribbeln**: einfach in den Ball laufen. **Schuss**: Hauptknopf („⚽ Schießen“) in der Nähe des Balls, Richtung = Blickrichtung.
- **Torwarte** halten beide Tore (Schüsse in die Ecken sind der Trick). Nach einem Tor gibt es Konfetti und der Ball geht zum Anstoß zurück. **5 Tore = 1 ⭐**.
- **Mit Freunden**: ein gemeinsamer Ball. Wer ihn zuletzt berührt hat, rechnet ihn aus und schickt Position/Tempo (Nachricht `fb`, ca. 8×/s solange er rollt); Tore und Spielstand sieht jeder. Neue Mitspieler bekommen den Stand beim Beitritt.
- **Turnier 🏆** (Pokal-Podest an der Nordbande): 3 Spiele gegen Roboter-Spieler, 3 gegen 3, jedes Spiel schwerer (Spiel gewonnen = +1 ⭐, Pokal = +5 ⭐ und Sticker „Pokalsieger“). Verloren? Das Spiel wird einfach wiederholt. **Mit Freunden** spielen alle im blauen Team; wer das Turnier startet, rechnet die Roboter (Nachricht `fbt`), die anderen sehen sie.
- Figuren: **Kapitän Jannis** und Trainerin Lena erklären das Spiel. Neue Musik „Stadion-Stimmung“.
- Technik: `js/fussball.js`; kleine Inseln nutzen den gemeinsamen Helfer `BI.buildIsleBridge` + `W.isles` (Brücke, Rand, Flughöhe, Schaum). Test: `node bunte-insel/tests/fussball.mjs` (`DEBUG=1` zeigt Rohwerte).


## Märchenland ✨🏰 (Erweiterung im Nordwesten, große Zauberinsel R≈78)
**Inspiriert** von der Stimmung großer Märchen- und Trickfilm-Welten – aber alles **selbst erfunden und bewusst neutralisiert** (eigene Namen, eigene Gestalt, eigene Farben; nichts davon ist ein Original oder ein geschütztes Zeichen). Die Insel hat **echte Höhen**: begehbare Hügel in Stufen und ein betretbares Schiff.
- **Schloss „Sternenglanz“** (hohe Türme, Mittelturm, Zinnen, Fahnen) mit Prinzessin Lilia, Märchentor, **Wunschbrunnen** (Wunsch tun, die ersten 3 = je ⭐), Blumenbeete, Glühfeen, Schmetterlinge und **Feuerwerk**.
- 16 Themen-Bereiche: ❄️ **Frostgipfel** (Eisberg zum Besteigen, Eisfee Frida, Schwester Anni, Schneemann Olli) · 🦁 **Königsfels** (Stufenfelsen 8 m mit goldenem Sonnenlöwen, Savanne, Löwenkönig Leo, Löwenkinder Samu & Jara, Wildschwein Warzel, Erdmännchen Erdi) · 🏴‍☠️ **Piratenschiff** (Deck betretbar, Laufplanke, Käpt'n Kralle) · 🧜 **Perlenlagune** mit Wasserfall (Meerjungfrau Marina) · 🪔 **Wüsten-Basar** (Zwiebeltürme, fliegender Teppich, Teppich-Tom, Prinzessin Jasra, Wunschgeist Dschinni) · 🌴 **Dschungel & Honigwald** (Baumhaus-Hügel, Bär Bruno, Honigbär Brummi, Hüpf-Tiger Tiggo, Ferkel Pinky, Esel Grauchen) · 🧸 **Spielzeug-Land** (riesige ABC-Würfel, Rakete, Sheriff Wilma, Raumfahrer Rex, zwei Quietschis) · 🎃 **Gruselhügel** (Knochi das Skelett, Dunkelfee Morgana) · 🏖️ **Strand der Träume** (Mali, kleiner Außerirdischer Pico) · 🤖 **Roboter-Ecke** (Rolli, Pummel).
- 🌙 **Nimmerland** (Mondhügel mit Baumhaus-Versteck, Sterne, Uhr-Turm, Teich): Fee Glimmer streut **Feenstaub** (Knopf ✨ → 14 s schweben, +1 ⭐ beim ersten Mal), Junge Pit, Krokodil Tick-Tack · 🐾 Elch Fridolin im Frostgipfel · 🕹️ **Greifer** im Spielzeug-Land (Preis gewinnen, die ersten 5 = je +1 ⭐) · 🎶 **Ukulele** am Strand (Melodie, +1 ⭐ einmal).
- 👑 **Thronsaal** im Schloss (Tor offen, Säulen, Thron auf Podest, Königin Aurelia; Dach verschwindet drinnen; auf dem Thron sitzen = +1 ⭐ einmal).
- **33 ansprechbare Figuren** mit kurzen, leichten Sätzen (werden vorgelesen), Spielautomat **„Sternschnuppen“**, Musik „Märchen-Zauber“, alle Orte im 🧭-Menü (Reiter „Orte“) und im 📋 Log. Technik: `js/maerchen.js` (Stufenhügel/Deck über `M.floor` → `W.groundY` in `world.js`), Test `tests/maerchen.mjs`.

**Optik (neu):** weiche eingebrannte Schatten unter Bäumen/Schloss, Wiesenflecken in mehreren Grüntönen, Blumen & Grasbüschel (Instanzen, nur mit Grafikchip), zweilagige Baumkronen; Schloss mit Fensterrahmen, Steinbändern, Treppe, Torbogen und Balkon.

## Begehbare öffentliche Gebäude 🏥🚓🚒🏛️🏫🍦🚉
Krankenhaus, Polizei, Feuerwehr, Rathaus, Schule, Eisdiele sowie die Bahnhöfe Hauptbahnhof und Südhalt sind jetzt innen begehbar (Tür, Möbel, Figur zum Reden; Dach verschwindet drinnen). Baustein: `BI.buildEnterable(..., { civic, npc, flat, roofExtra, gap })` in `js/town.js`. Dazu auf den Inseln: Kino (Sitzreihen, Popcorn), Scheune (Heu, Traktor), Stadt-Hochhäuser (Büro, Bank, Hotel, Kaufhaus mit Lobby), Fellretter-Insel (Café, Rathaus, 4 Hütten). Alle vier Bahnhöfe sind begehbar (die quer gebauten Strand/Leuchtturm über `BI.buildEnterableRot`, ein um 90° gedrehter Gebäude-Baustein). Märchenland-Schloss mit Thronsaal. Bewusst nicht begehbar: die Zotik-Häuser (Miniatur-Maßstab 0,6 – Räume wären zu klein), das schräg gebaute Bauland-Haus und die Aufbauten des Dampfers; Drachenhöhen, Atlantis und Radio haben keine geschlossenen Häuser (offene Attraktionen). Test: `tests/gebaeude.mjs`.

**Drachenhöhle 🐉 (Drachenhöhen):** begehbares Felsenhaus im Westen der Insel (Tür zur Plaza): Nest mit drei Drachen-Eiern (Knopf „Drachenei streicheln“, +1 ⭐ einmal), Goldhaufen mit Edelsteinen, Kristalle, Fackeln, Höhlenforscherin Flora. Aufgebaut mit `BI.buildEnterableRot` + `BI.CIVIC.drache`.

**Regenbogen-Sterne 🌈:** Erscheint ein Regenbogen, tauchen 6 größere Sterne auf, deren Farben im Regenbogen-Kreis wandern (eigene Instanzen in `main.js`, normale Sterne bleiben gold). Test: `tests/gebaeude.mjs`.

**Flackern behoben:** Boden-Flächen, die nur Millimeter übereinander liegen (Wiese, Sand, Wege, Markierungen), liegen jetzt in getrennten Meshes mit eigenem `polygonOffset` (`BI.layerMeshes`, auch für Zotik/Atlantis/Radio); Wiesenflecken überlappen sich nicht mehr; Kamera-Nahebene 1,4 statt 0,8 (Ego-Kamera 0,5), Ferne 640 – genauerer Tiefenpuffer, besonders auf Handys. Tier-Aktionen im Spaß-Menü holen das Tier jetzt automatisch aus dem Zuhause.

## Sammeln & Sammelbuch 🎣🥅⛏️📖 (alle Inseln)
Ein Sammelspiel für jeden Tag (eigene Namen und Bilder, nichts kopiert – inspiriert von beliebten Sozial-/Sammelspielen). Alles mit **Bildern statt Text**, Namen werden vorgelesen:
- 🎣 **Angeln** am See und an jedem Strand: Knopf „Angeln“ erscheint am Wasser → auswerfen → warten → bei „❗ Es beißt!“ nochmal drücken → Fisch (12 Arten, See und Meer, nachts besondere; manchmal ein alter Stiefel 😄), Größe in cm mit Rekord.
- 🥅 **Käfer fangen**: im Gras krabbeln und flattern bis zu 8 Käfer (12 Arten, Funkel nur nachts); „Käfer fangen“ (Aktionstaste oder Spaß-Menü) – seltene entwischen manchmal.
- ⛏️ **Buddeln**: glitzernde Stellen am Strand (jede Insel) → „Buddeln“ → Fund (Muscheln, Münzen, Dino-Knochen, Flaschenpost, Goldener Schlüssel …).
- 📖 **Sammelbuch** (Spaß-Menü → „Kreativ“, oder im 🏅 Sammelalbum der Knopf „Sammelbuch öffnen“): 42 Einträge in drei Kapiteln (je 14; 6 davon nur auf Drachenhöhen, im Märchenland oder am Dampfer-Hafen) + Tab „Tiere“ (öffnet das Tierbuch vom Bauernhof). Neuer Eintrag +1 bis +4 ⭐ je nach Seltenheit, **Tagesglück** (+2 ⭐ fürs heutige Wunschwesen), Meilensteine bei 5/10/20/30/42 Einträgen und je Kapitel +10 ⭐.
- **Verbindung zu vorhandenem:** neue Sticker im Sammelalbum (Angler, Käferfreund, Schatzgräber, Buchleser, Sammelmeister), Tagesaufgaben (Fische, Käfer, Fundstücke), Aufgaben-Log „📖 Sammelbuch & Fangen“, Spaß-Menü (Angeln / Käfer fangen / Buddeln / Sammelbuch), Aktionstaste (hat Vorrang vor geparkten Fahrzeugen). Datei `js/sammeln.js`, Spielstand `save.sammel`, Test `tests/sammeln.mjs`.
- 🎪 **Tages-Ereignis** (jeden Tag ein anderes Fest): Angelfest (mit Girlande am See), Käfertag (14 statt 8 Käfer), Buddel-Fest (6 statt 4 Stellen), Regenbogen-Tag (alle paar Minuten ein Regenbogen mit bunten Sternen). Seltene Arten sind dann dreimal so häufig, die ersten 5 passenden Fänge geben +1 ⭐ extra, Sticker „Festgast“. Hinweis steht im Sammelbuch, im Log und als Meldung beim Start.
- 🏠 **Zimmer zeigen:** Mit Freunden (Mitspielen) sieht jeder das eingerichtete Zimmer der anderen, wenn er sie besucht. Im fremden Zimmer gibt es den Knopf „❤️ Herz schenken“ (+1 ⭐ für beide, ein Herz pro Freund und Tag); Herzen stehen im Zimmer-Fenster, Sticker „Herzensfreund“ und „Gastgeber“ (5 Herzen). Wer 3 Fische / 3 Käfer / 3 Funde hat, schaltet **Aquarium, Vitrine und Fundtisch** fürs Zimmer frei – sie zeigen das Gesammelte (auch bei Besuchern). Nachrichten `rm` (Zimmer) und `hrt` (Herz) im Netz.
- 🧪 `tests/laden.mjs` prüft ohne Browser, dass der Ladebalken-Zähler `all=` zur Zahl der Skripte passt und jede js-Datei eingebunden ist.

## Inselmuseum 🏛️ (Hauptinsel)
Offener, runder Pavillon mit Kuppel (`js/museum.js`, `BI.createMuseum`). **Igel-Forscherin Ida** (eigene Figur) nimmt alles aus dem Sammelbuch an: Fische schwimmen im Aquarium, Käfer flattern im Glas-Garten, Funde liegen in der Vitrine. Neue Spende +1 ⭐ (selten +3 ⭐), volle Abteilung +10 ⭐, Sticker „Museums-Forscher“ ab 10 Stücken. Ohne neue Stücke gibt Ida einen Tipp, was fehlt und wo man es findet. Wohin?-Ziel „Inselmuseum“, Aufgaben-Log, Spielstand `save.museum`. Test: `tests/museum.mjs`.

## Bewohner-Wünsche 💭 (jeden Tag)
Jeden Tag wünschen sich 3 Bewohner der Hauptinsel einen Fisch, Käfer oder Fund (`js/wuensche.js`). Über ihrem Kopf schwebt eine Gedankenblase mit dem Bild. Ansprechen: Hat man es gefangen/gefunden, wird es übergeben (+3 ⭐, Freundschaft +2), sonst sagt der Bewohner, was er möchte und wo es das gibt. Alle 3 erfüllt: +5 ⭐ und Sticker „Wunscherfüller“. Aufgaben-Log, Spielstand `save.wish`. Test: `tests/wuensche.mjs`.

## Basteln & Deko 🛠️ (Hauptinsel + überall draußen)
`js/basteln.js` (`BI.createBasteln`, Rezepte `BI.BASTEL`). Unter Bäumen in der Nähe liegen **Äste 🪵** und **Steine 🪨** (Aktionsknopf „aufheben“, kommen nach ein paar Sekunden woanders wieder); Baum hauen (`fun.js` → `W.onTreeHit`) schüttelt manchmal einen Ast herunter. An der **Bastelbank von Biber Benno** (eigene Figur, neben dem Inselmuseum, Wohin?-Ziel „Bastelbank“) bastelt man 9 Sachen: Holzbank, Laterne, Vogelhaus, Blumenkübel, Lagerfeuer, Steinbrunnen, Pilzlampe, Holzschild, Steinmäuerchen. Erstes Basteln je Sache +2 ⭐, Sticker „Bastelprofi“ (5 verschiedene) und „Dekorateur“ (3 draußen aufgestellt). Die Deko-Tasche (Spaß-Menü „Basteln & Deko“) stellt Sachen vor dir auf (überall draußen, nicht auf Straßen, max. 40); der Aktionsknopf an einer Sache packt sie wieder ein. Spielstand `save.bastel`. Tests: `tests/basteln.mjs`, `tests/basteln-pad.mjs` (Controller).

## Natürliche Berge ⛰️ (`js/berge.js`)
`BI.BERG`: ein Baustein für alle Berge, Felsen, Kristalle, Tannen und schwebenden Inseln der alten Welten. `BI.BERG.hoehe(h, da, db)` ist zugleich der begehbare Boden (`floor` in `maerchen.js`, `schluessel.js`, `wunsch.js`, `zotik.js`) und die Form des gezeichneten Berges (`huegel`), beides passt deshalb immer zusammen. `h = { a, b, r0, tiers, step, dr }`: Fuß `r0`, Höhe `tiers · step`, ebene Kuppe `r0 − dr · (tiers − 1)`. Gegenstände am Hang bekommen ihre Höhe über `hoehe` und nie als feste Zahl. Weitere Formen: `gipfel` (Kulisse mit Schnee), `klippe`, `insel`, `fels`, `kristall(e)`, `tanne`. Test: `tests/berge.mjs`.

## Wasserfall-Hügel 🏞️ (Hauptinsel)
`js/bachtal.js` (`BI.createBachtal`): Felsenhügel mit zwei Klippen-Stufen (1,6 m und 3,2 m), Steintreppen (Stufen 0,32 m), Wasserfall in einen Teich und ein Bach bis zum See. Der Platz wird beim Start frei gesucht (frei, keine Straße/Schiene, Bachlauf frei; `world.js` rückt Bäume aus diesem Bereich); findet sich keiner, entsteht nichts. Begehbar über `W.hills` (world.js: `groundY`, `stepAt` = zu hohe Kanten sind Wände; `resolve` hält Fahrzeuge und Figuren fern). Am Bach angeln (`W.stream`, Seefische). Wohin?-Ziel „Wasserfall-Hügel“, `?bach=0` schaltet ihn ab. Test: `tests/bachtal.mjs`.

## Schatzsuche 🗺️🧰 (alle Inseln)
**Schatzmeister Piet** (Hauptinsel nahe dem Start, Knopf „🗺️ Schatzsuche starten“) gibt das erste Bilder-Rätsel (wird vorgelesen). Eine **goldene Lichtsäule** zeigt schon von Weitem, wo die Kiste steht; der Pfeil 👣 führt zur Insel. Jede Kiste = +1 ⭐ und das nächste Rätsel: Freizeitpark → Fußball-Arena → Märchenland → Funkwelle → Drachenhöhen → Regenbogenwelt → Lunaris → Atlantis (großer Schatz +10 ⭐, Sticker „Schatzjäger“; danach geht es von vorn, dann +5 ⭐). Immer nur **eine** Kiste und **ein** Strahl (sparsam). Datei `js/schatz.js`, Test `tests/schatz.mjs`.

## 🧭 „Wohin möchtest du?“ – übersichtlich in Reitern
Das Menü hat fünf Reiter mit Zähler: 🏝️ Inseln, 🏠 Hauptinsel, 🕹️ Spiele (alle Spielautomaten, Schatzsuche, Turnier), 📍 Orte (Märchenland-Sehenswürdigkeiten, Lunaris-Viertel, Park-Büro, Funkturm …), 🚗 Fahrzeuge. Jede Zeile: großes Bild, Name, **👣 Weg zeigen** und **✨ Hinzaubern**. Neue Orte tragen sich über `DEST` in `main.js` ein (Kategorie `cat`), die Spielautomaten werden automatisch aus der Welt gelesen – nichts geht verloren. Test: `tests/wohin.mjs`.

## Bild-Tafeln 🪧 und Kinder-Spiele 🧒 (für Kleine, die noch nicht lesen)
- **Bild-Tafeln** (`js/tafeln.js`) stehen an den Eingängen aller Welten: große Bilder + höchstens 3 Wörter. Beim Hinlaufen (einmal) oder mit dem Hauptknopf „🔊 Vorlesen“ wird der Text **laut vorgelesen**. Sparsam: Pfosten in einem Mesh, weit entfernte Tafeln sind unsichtbar. Test: `tests/tafeln.mjs`.
- **13 neue Mini-Spiele** (`js/minis3.js`), nur Antippen, kein Verlieren, Erklärung mit Bildern statt Text; jede Insel hat ihren eigenen Spielautomaten und alle gehen auch „Mit Freunden“: 🦋 Schmetterlinge fangen (Hauptinsel), 🚦 Ampel-Held (Stadt), 🎠 Karussell-Ringe (Park), 🌈 Farben-Suche (Regenbogen), 🎣 Fische fangen (Dampfer), 🥚 Drachen-Eier, 🐶 Welpen-Suche (Fellretter), ⚽ Elfmeter (Fußball), 🔷 Formen-Suche (Bauland), 🎵 Noten-Fang (Funkwelle), 🔥 Zauber-Suche (Zotik), ⭐ Sternschnuppen (Märchenland), 🫧 Blasen-Pop (Atlantis). Vier Bausteine: Tipp-Jagd, Such-Bild, Ring-Fang, plus Ampel und Elfmeter. Test: `tests/minis3.mjs`.

## Kleinere Welten
Zotik (Lunaris, jetzt R≈70 bei (0, 380)), die Funkwelle (R≈64 bei (240, 184), Plätze und Reichweite der Radios angepasst) und Atlantis (Höhle R≈96) sind auf **Inselgröße** verkleinert. Zotik und Atlantis werden dafür in Original-Maßen gebaut und im Maßstab `S` (0,625 / 0,6) um die Mitte verkleinert (Meshes, Kollisionen, Laufregeln, Figuren); die Brücke bzw. Treppe an der Oberfläche bleibt in echten Maßen. Test: `tests/welten.mjs`.

## Regenbogenwelt 🌈 (Erweiterung, Aufklärung für Kinder)
Kleine Insel im Westen (Spiegelbild zum Freizeitpark), über die Brücke erreichbar; auch per 🧭 Wohin? → „Regenbogenwelt“.
- **Plaza** mit Regenbogen-Ringen und Brunnen (🌈 „Freude teilen“: Konfetti, ein Spruch über Vielfalt, alle 45 s +1 ⭐), zwei große **Regenbogen-Bögen**, **Flaggen** (Regenbogen, Trans, Bi, Pan), bunte Häuser, Tanzfläche, bunte Bäume.
- **Bewohner** (10 Personen, zum Antippen): zwei Mamas, zwei Papas, Oma & Opa, Lehrer Leo (Auslachen ist nicht okay, Hilfe holen), Sam, Kinder … Sie erzählen kindgerecht und freundlich, dass Familien verschieden sind, jeder richtig ist, wie er ist, und dass man niemanden auslacht.
- **Regenbogen-Bühne 🎤** im Westen: „Pride 24/7 · 365 Tage“ mit ~30 tanzenden Menschen davor, vier Künstlern auf der Bühne und einer Leinwand, auf der 5 bekannte Pride-Songs zu lesen sind (Over the Rainbow, I Will Survive, Dancing Queen, Vogue, Born This Way – nur Titel und Künstler, die Liste wandert alle 12 s weiter). Die Menge tanzt nur, wenn man in der Nähe ist.
- **Pride-Parade 🏳️‍🌈**: Rund um den Brunnen fahren rund um die Uhr zwei Regenbogen-Trucks mit Anhängern („PRIDE“, „Liebe für alle“, „Jeder ist willkommen“), darauf tanzen Menschen; 16 Menschen laufen friedlich hinterher, viele mit Flaggen. Läuft nur, wenn man in der Nähe ist (Fahrzeuge sind je ein gebündeltes Mesh).
- Sparsam: Boden, Bögen, Flaggen und Häuser stecken im einen Welt-Mesh; zur Laufzeit nur Schilder, Bewohner und wenige Funken (nur in der Nähe). Quelltext: `js/rainbow.js`.

## Fellretter-Bucht 🐶 (Erweiterung, Themen-Insel im Süden)
Rettungshund-Welt, **frei erfunden**: eigene Namen, eigene Hunde, Fahrzeuge, Farben und ein eigenes Wappen (Knochen) – keine Figuren, Namen, Orte oder Logos aus Fernsehserien. Erreichbar über die Brücke im Süden oder 🧭 „Fellretter-Bucht“.
- **Goldene Statue „Jannis & Blitz – die ersten Fellretter“** auf der Plaza (Jannis mit hochgereckten Armen in deinem Look, Blitz sitzt daneben). Am Sockel: „Statue bewundern“ → Konfetti, Spruch, alle 60 s +1 ⭐.
- **Bellwarte**: Zentrale mit hohem Turm, Aussichtsring und sieben bunten Hallentoren. Davor parken die Fahrzeuge der Fellretter: Rodel (Eis & Schnee, Schneemobil), Welle (Wasserrettung, Boot), Sprudel (Feuerwehr), **Blitz (Streifenwagen, Jannis' eigener Hund)**, Brumm (Bau, Bagger), Pia (Pilotin, Flugzeug) und Bella (Sani, Krankenwagen). Jeder Hund steht bei seinem Fahrzeug, wedelt und erzählt Sicherheits-Tipps.
- **Sonnenbucht**: Café, Rathaus mit Uhrenturm, Leuchtturm, kleine Häuser, Palmen, Sonnenschirme, Bürger zum Plaudern (u. a. Bürgermeister Bommel, Käpt'n Karla, Mechaniker Max, Lotta, Ole).
- **Mit den Hunden spielen 🐾**: Vor jedem Fellretter-Hund (E/Knopf „Mit Hund spielen“) öffnet sich eine Spielleiste: 💬 Reden (die Hunde „sprechen“ in der Fantasie, jeder mit eigener Art und vielen Sprüchen), 🐾 Pfötchen, 🎾 Ball holen (Ball in Blickrichtung werfen, der Hund holt ihn und bringt ihn zurück, +1 ⭐), 🦴 Leckerli (+1 ⭐ alle 40 s), 🔄 Rolle, 🤸 Salto. Danach trottet der Hund zurück zu seinem Fahrzeug.
- **Einsätze 🚨**: werden **nur an der Einsatz-Tafel in der Fellretter-Bucht** angenommen (neben der Bellwarte, E/Knopf „Einsatz-Tafel“), führen dann aber in andere Welten: Freizeitpark, Stadt, Regenbogenwelt/-Bühne, Freibad, Camp, Spielplatz, Krankenhaus, Tierpark, Verbotener Wald, Kino. Der Einsatz-Hinweis und die Leuchtsäule erscheinen nur in der passenden Welt: in der Welt des aktuellen Ziels (mit Pfeil und Entfernung) und in der Fellretter-Bucht (dort wird berichtet), sonst sind sie ausgeblendet (`BI.worldAt` in `js/themes.js` erkennt die Welt). Pro Einsatz zwei Ziele (gelbe Leuchtsäule, Pfeil und Entfernung im Hinweis unten in der Mitte, damit er die Anzeigen oben nicht überdeckt, am Ziel „Helfen“), dann zurück zur Tafel zum Bericht: +5 ⭐ (Wiederholung +2). Zwölf Einsätze mit den Fellrettern (Pia, Brumm, Sprudel, Welle, Rodel, Bella, Blitz); wer alle zwölf schafft, bekommt die Goldene Fellretter-Medaille (+30 ⭐). Fortschritt wird im Spielstand gespeichert, die Tafel zeigt Haken. Quelltext: `js/einsatz.js`.
- Eigene Musik „Fellretter-Marsch“. Sparsam: alles Statische im Welt-Mesh, zur Laufzeit nur Schilder, Hunde, Bewohner und zwei Statuen-Figuren. Quelltext: `js/pups.js`; `BI.makeDog` (util.js) kann jetzt Fell-, Uniform- und Hut-Varianten.

## Dampfer-Hafen 🎬 (Erweiterung, Stummfilm-Welt im Nordwesten)
Eine Welt wie ein Zeichentrickfilm der 1920er: alles **in Schwarz-Weiß**, Schachbrett-Plaza, Filmstreifen-Tor, Gummischlauch-Figuren. Erreichbar über die lange Brücke im Nordwesten oder 🧭 „Dampfer-Hafen“. Eigene Musik: „Dampfer-Ragtime“ (selbst komponiert, Klavier-Stil mit Oompah-Bass).
**Rechtliches:** Die Hauptfigur **Dampfer-Willi, der Hafenmaus** lehnt sich an den Look der Maus aus dem Film von 1928 an (schwarzer Körper, weißes Gesicht, runde Ohren, kreisrunde Augen, dünne Gummi-Glieder). Dieser frühe Film und seine Figur sind in den USA seit dem 1. Januar 2024 gemeinfrei. Deshalb gibt es bewusst **keine Handschuhe, keine Farben, kein Logo und keine Namen oder Figuren späterer Filme** – Namen, Geschichten, Musik und alle anderen Figuren sind frei erfunden, keine Verbindung zu einer Firma. (Marken können unabhängig vom Urheberrecht bestehen; das ist keine Rechtsberatung – bei einer größeren Veröffentlichung bitte kurz fachlich prüfen lassen.)
- **Statue** „Dampfer-Willi“ (3,5 m, Pfeifen-Pose) auf dem Sockel der Plaza, daneben der **lebendige Willi**: Spielleiste 💬 Reden (er spricht nur in Zwischentiteln), 💃 Tanzen (Charleston), 📯 Pfeifen, 👋 Winken, 🤹 Gummi-Arme (Arme dehnen sich und federn zurück).
- **Farbe zurückbringen 🎨**: 6 Farbeimer; jeder öffnet eine Ecke, in der Wimpel, Ballons und Blumen in Farbe aufpoppen. Alle sechs → großes Farbfest (+10 ⭐).
- **Dampfer-Orchester 🎼**: 6 Instrumente im Pavillon (Flaschen-Xylophon, Waschbrett, Blechtrommel, Quietsch-Ente, Tuba, Dampfpfeife), jedes mit eigenem Klang; alle gespielt → Konzert (+5 ⭐).
- **Noten finden 🎵**: 8 schwebende Noten (aufsteigende Tonleiter), alle gefunden → +8 ⭐.
- **Dampfer „Brummel“** mit Schaufelrad, rauchenden Schornsteinen und **Dampfpfeife** (am Steuerrad), **Freiluftkino** mit Stummfilm „Willi am Steuer“ (live gezeichnet mit Zwischentiteln, Filmkorn und Kratzern, +2 ⭐ beim ersten Ansehen), Statue bestaunen (+1 ⭐), sechs Bewohner mit eigenen Geschichten.
- **Highlight-Spiel 🏗️ Hafen-Kran** (Spielautomat am Kran, auch im 🎮-Menü): Kisten im richtigen Moment fallen lassen und stapeln; Überstehendes wird abgeschnitten, Perfekt-Treffer geben Kombo-Punkte.
- Einträge im Aufgaben-Log 📋 (🎬 Dampfer-Hafen, 21 Ziele). Quelltext: `js/dampfer.js` (Welt, Willi-Figur `BI.makeWilli`, Interaktionen), `js/minis2.js` (Hafen-Kran).

## Tag und Nacht für die Bewohner 🌙
Wird es Nacht (🌙-Knopf oder im Bett schlafen bis zum Morgen), meldet sich die Insel: „Es wird Nacht …“. Die Bewohner aller Welten laufen zu ihrem Zuhause (dem Platz, an dem sie morgens losgegangen sind) und schlafen dort im Stehen mit wippendem **💤**. Spricht man sie an, murmeln sie Nacht-Sätze („Psst … ich schlafe schon“, „Schlaf auch gut – dein Bett wartet zu Hause!“). **Wach bleiben** nur die Nachtwache: Ritter in den Drachenhöhen, die Wächter in Lunaris und DJs mit Fans in der Funkwelle. Tauben, Eichhörnchen, Möwen und Schmetterlinge sind nachts verschwunden, dafür schweben **Eulen** 🦉 über der Hauptinsel und den Drachenhöhen und **Glühwürmchen** blinken rund um die Spielfigur (nicht in Atlantis). Am Morgen („☀️ Guten Morgen!“) hüpfen alle wach und gehen wieder ihren Weg. Sparsam: Glühwürmchen sind ein einziges Punkte-Objekt mit 36 Punkten (Sparmodus 18), das mit der Figur mitwandert; 💤 teilen sich ein Material; Eulen sind je ein Mesh wie die anderen Tiere. Quelltext: `js/life.js` (Abschnitt „Tag und Nacht“), `life.update(…, night)` in `js/main.js`.

## Aufgaben-Log 📋 (alle Aufgaben und Hinweise an einem Ort)
Der Knopf 📋 (oben, links neben 🌙) oder ein Tipp auf die Anzeige oben öffnet das Log (es steckt im Inselreise-Fenster, Esc schließt). Mit ✅ (fertig) und ⬜ (offen), bei offenen Zielen mit „👣 Weg“:
**▶ Als Nächstes** (alles Offene auf einen Blick plus Tipps), **📖 Inselreise** (alle Kapitel, das aktuelle mit Ziele-Liste), **🚜 Hof-Aufgaben**, **🚨 Fellretter-Einsätze** (alle 12, der laufende mit Schritten und Bericht), **📦 Aufträge mit Fahrzeugen**, **🎁 Tagesgeschenk** (Serie).
Oben im Bild gibt es nur noch **eine** Anzeige (Hof-Aufgabe, sonst das nächste Inselreise-Ziel; die separate Hof-Leiste ist weg), der Einsatz-Hinweis sitzt unten in der passenden Welt. Quelltext: `js/tasklog.js` (reine Anzeige, kein eigener Spielstand), Daten aus `story.js`, `farm.js` (`log()`), `einsatz.js` (`log()`) und `main.js`.

## Highlight-Spiele: jede Welt eine andere Spielart 🕹️
Jede Welt hat einen **Spielautomaten** (davorstellen → „Spielen“) mit ihrem eigenen Highlight-Spiel; alle stehen auch im 🎮-Spiele-Menü (allein oder mit Freunden: gleicher Startwert = gleiche Strecke, es zählen die Punkte). Tastatur und Touch (mehrere Finger).
- 🐶 **Fellretter-Sprint** (Fellretter-Bucht) – **Jump 'n' Run**: Doppelsprung, Lücken, Stacheln, Läufer und Flieger (draufhüpfen), bewegliche Plattformen, Sprungfedern, Checkpoints, 3 Leben, 3 versteckte Sterne, Rettung am Ende. ←/→ + Leertaste bzw. ◀ ▶ und Sprungknopf. (`js/jump.js`)
- 🏝️ **Heli-Rettung** (Hauptinsel) – **Flug-Geschicklichkeit**: Halten = steigen, durch Felsentore fliegen, Vögel meiden, Sterne und Gerettete einsammeln, wird schneller und enger.
- 🏙️ **Taxi-Rush** (Stadt) – **Spurwechsel-Rennen**: Tippen/Ziehen oder ←/→, Autos und Sperren ausweichen, Fahrgäste (+5) und Münzen sammeln, „Knapp!“-Bonus.
- 🥫 **Dosen-Knall** (Freizeitpark) – **Wurfbude**: Ball ziehen, zielen (Flugbahn-Vorschau), loslassen; Dosenpyramiden wackeln und fallen, 5 Pyramiden, goldene Dose, Kombos.
- 💃 **Pride-Disco** (Regenbogenwelt) – **Rhythmus-Tanzspiel**: Pfeile im Takt treffen (D F J K, ←↓↑→ oder auf die Spuren tippen), eigener Beat mit Kick, Snare, Hi-Hat und Bass, Töne im Browser erzeugt, Perfekt-Treffer und Kombo-Multiplikator.
- ⚔️ **Elementar-Kampf** (Zotik – Lunaris) – **Rundenkampf im Elementkreis**: Feuer › Natur › Licht › Schatten › Wasser › Feuer. Das passende Element wählen = doppelter Schaden (am Anfang leuchtet der Tipp), das falsche schlägt zurück; 5 Herzen, Monster aus der Zotik-Welt (Moosling, Dornenwolf, Frostgeist, Lavadrache …), Kombos. Tippen oder Tasten 1–5.
Quelltext: `js/minis2.js` (vier Spiele), `js/jump.js`, `js/arcade.js` (Automaten); `js/mini.js` reicht Zeiger-ID, Ziehen und Loslassen durch und lädt Erweiterungen über `BI.MINI_EXT`; `js/audio.js` hat dafür `A.note`/`A.drum`/`A.now`.
Außerdem **vier weitere Fellretter-Einsätze** (jetzt 12; Goldmedaille nach allen zwölf).

## Musik für jede Welt und jeden Bereich 🎵
Beim Laufen wechselt die Musik sanft (Überblendung) je nach Ort. Alle Melodien sind selbst komponiert und werden im Browser erzeugt (kein Download, keine fremden Lieder); der Knopf 🎵 schaltet sie ab.
Hauptinsel (Sonnige Wiese), Stadt (Stadt-Jazz), Freizeitpark (Jahrmarkt-Walzer), Regenbogen-Plaza (Regenbogen-Pop), Regenbogen-Bühne (Pride-Disco), Freibad (Strandparty), Bauernhof (Hof-Polka), Camp (Lagerfeuer, 3/4), Kampfarena (Arena-Rock), Verbotener Wald (düster mit Herzschlag), Himmels-Parcours (Chiptune, nur während des Laufs), Kino-Foyer (ruhig; im Film Stille) und Spielzeugladen (Spieluhr). Nachts läuft alles etwas langsamer.
Neue Bereiche: Thema in `js/themes.js` (`BI.THEMES`) ergänzen und in `BI.zoneAt` einen Ort zuordnen. Der Sequencer in `js/audio.js` läuft über einen eigenen Timer, damit die Musik auch bei wenigen Bildern pro Sekunde rund bleibt.

## Charakter-Studio 🧑‍🎨 (wie bei den Sims)
Im Titelmenü „Mein Held“ und im Kleiderschrank. Der Held dreht sich als Vorschau (⟲ ⏯ ⟳), **🎲 Zufall** würfelt eine Figur.
- **Figuren**: bis zu 6 eigene Figuren speichern (jede mit Name, Aussehen, Kleidung), wechseln, ➕ neu, 📄 kopieren, 🗑️ löschen (mit Rückfrage). **Vorlagen** (20 Helden, z. B. Oma Gerda, Opa Otto, Ninja Kai, Prinzessin Lilly, Rockstar Rex, Zauberer Merlin, Wikinger Olaf, Clown Pippo) sind der Startpunkt – ändert man etwas, wird daraus eine eigene Figur mit allen Werten.
- **Körper**: Alter (Kind bis Senior), Größe (5 Stufen), Körperform (schlank bis rund), 13 Hautfarben (inkl. Fantasie-Farben).
- **Gesicht**: Gesichtsform, Nase, Mund (8), Lippenfarbe, Bäckchen, Sommersprossen, Narbe. **Augen**: Form (5), Farbe (10), Augenbrauen, Brille (Rund, Sonnenbrille, Streber, Herz) mit Farbe.
- **Haare**: 23 Frisuren, 18 Farben, Strähnen. **Bart**: 9 Formen (Stoppeln bis langer Bart) mit Farbe.
- **Kleidung**: Oberteil (T-Shirt, Kapuzenpulli, Rollkragen, Jacke, Anzug, Weste), Ärmel, Schnitt (Shirt/Kleid/Latzhose), Hose/Shorts/Rock, Farben, Streifen, Aufdruck. **Schuhe**: Turnschuhe, Stiefel, Sandalen, barfuß. **Zubehör**: Ohrringe, Kette, Stirnband, Haarspange, Maske, Uhr, Rucksack, Umhang … **Hüte**: 18.
- Mitspieler sehen die Figur genau so; ungültige Werte werden abgefangen. Resourcenschonend: neue Details nur, wenn gewählt – die Passanten bleiben unverändert.

## Rollator 🦽 (Gimmick)
Im Spielzeugladen (5 ⭐) oder einfach so in der Stadt/im Park zu finden; wer „Oma Gerda“ oder „Opa Otto“ wählt, bekommt gleich einen. Man steht dahinter und schiebt. **Turbo = Wheelie mit Raketen-Flammen** und über 19 m/s – Unfug erlaubt (Passanten springen zur Seite). Hupe = Klingel.

## Rucksack 🎒 (Knopf links oben oder Taste I)
Alles, was du hast, ordentlich sortiert: **Essen** (Ernte & Zutaten, Zum Essen, Tränke, Blumen & Geschenke), **Kleidung**, **Spielzeug & Gadgets**, **Zimmer-Deko**, **Tiere**. Tippe einen Gegenstand an: „**Was ist das?**“ und „**Wofür?**“ erklären ihn, passende Knöpfe (Anlegen, Essen, Holen, Mitnehmen …) benutzen ihn. Der Reiter **❓ Hilfe** erklärt das ganze Spiel. Im Laden steht an jedem Stück, wofür es ist.
- **🎁 Verschenken** und **🔄 Tauschen** mit verbundenen Freunden (Mehrspieler): Geschenke kommen sofort an (auch Sterne); beim Tausch wählen beide etwas aus, beide bestätigen, dann wird getauscht. Es gehen nur feste Gegenstände aus dem Spiel (keine freie Eingabe), Fremdes wird ignoriert.

## Spaß (Schnellmenü 🎉)
Das Schnellmenü zeigt nur die 6 passendsten Aktionen (Baum in der Nähe → Hauen, RC-Auto weit weg → Holen, nachts → Feuerwerk, oft benutzte zuerst), „Mehr“ zeigt alle:
Tanzen (das ganze Dorf tanzt mit), Kanone, Ahoi, Blitz-Trick, Apport, Kaugummi werfen (Kleckse bleiben, Treffer = ⭐), Ball, Luftballons, Feuerwerk, Seifenblasen und **XXL-Seifenblase** (Jannis schwebt in der Riesenblase), **Baum hauen** (wackelt, Blätter und Äpfel fallen, nach 8 Treffern gibt der Baum auf), Blitz bellen/suchen.

## Bauen wie bei den Sims (kostenlos)
🏗️: auf den Boden tippen/klicken, Teil wählen, ✔. Boden, Disko-Boden, Wand, Tür, Fenster, Dach, Turm, Möbel (Sofa, Bett, Tisch, Fernseher, Pflanze, Lampe), Garten & Spaß (Baum, Beet, Zaun, Brunnen, Pool, Trampolin, Rutsche, Zelt, Hundehütte), 8 Farben, drehen, löschen, alles wird gespeichert.

## Steuerung
- **Handy**: Joystick links (läuft/lenkt); wer daneben in die untere linke Ecke tippt, bekommt den Stick direkt unter den Finger, beim Loslassen springt er zurück. Kleine Totzone gegen Zittern, ein neuer Finger übernimmt immer, App-Wechsel oder Pause lassen alles los. Rechts wischen = Kamera. Rechts eine Knopf-Raute wie auf einer Konsole: unten der große bunte Aktion-Knopf (fahrende Autos anhalten, dann einsteigen; Reden, Einkaufen …, ohne Ziel blass „✋ Aktion“), rechts Springen/Turbo/Steigen, links Hallo/Hupe, oben Sirene/Türen/Sinken/Baum hauen (nur wenn passend). Tastatur-Hinweise sind am Handy ausgeblendet.
- **PC**: WASD/Pfeile, E bei fahrenden Autos zum Anhalten und danach zum Einsteigen, Leertaste Hupe/Sprung (Hubschrauber: steigen), X sinken, Shift Turbo, F Sirene/Türen/Baum hauen, 1–0 Spaß, B Bauen (G bauen, O drehen, K Farbe, Entf), V Ego-Kamera, N Nacht, M Ton, C Kameraabstand, Q/R Kamera, P/Esc Pause, Maus ziehen = Kamera.

## Leichtgewichtig
Die statische Welt ist ein einziges gebündeltes Mesh mit Vertexfarben, Bäume sind Instanzen (damit sie einzeln wackeln können), Partikel in einem Draw-Call, keine Schatten-Maps, die Auflösung passt sich bei niedriger Bildrate automatisch an. Auf Handys beginnt das Spiel mit niedrigerer Renderauflösung; Minikarte und HUD werden seltener neu gezeichnet.

## Starten / Testen
```bash
python3 -m http.server 8080            # im Repo-Hauptordner
# http://localhost:8080/bunte-insel/
npm i -D playwright                    # einmalig, nur für den Test
BASE=http://localhost:8080 node bunte-insel/tests/e2e.mjs   # optional THREE=/pfad/three.min.js für Offline
```
Die Tests prüfen deutsche Texte: auf einem Rechner mit englischer Systemsprache mit `LANG=de_DE.UTF-8` starten (sonst schaltet das Spiel auf Englisch um).

**Story-Logik ohne Sackgassen** (`tests/storylogik.mjs`): Jede Welt lässt sich allein freispielen – „🛒 Einkäufer“ gibt es schon im Spielzeugladen auf der Hauptinsel, Taschi-Land (mit Portal) verlangt „🐾 Haustierfreund“ (Haustier füttern) statt einer Party mit Freunden, Fellretter-Einsätze führen im Story-Modus nur in schon offene Welten, und das Sammelalbum hat keine doppelten Sticker mehr (💐 Schenker und 🐾 Haustierfreund haben eigene Sticker).
Dateien: `js/util.js` (Geometrie-Bündelung, Figuren, Pappnase, Blitz, Partikel), `js/audio.js`, `js/world.js` (Insel, Straßen, Schienen, Spielzeugladen, Kollision), `js/vehicles.js` (Fahrzeuge, Hubschrauber, Zug), `js/fun.js` (Kaugummi, Tanz, Ball, Ballons, Feuerwerk, Blasen, Baum hauen), `js/build.js` (Bauen), `js/main.js` (Steuerung, Kamera, Missionen, Laden, Hund, Schnellmenü).



### 🧒 Kinderleichter Einstieg, roter Faden & schnellerer Start (November 2026)
- **Hauptmenü aufgeräumt:** Speichern/Google, Konto, Fernseher, Handy-Controller, Handbuch und Fehler melden liegen hinter „⚙️ Speichern, Fernseher & mehr“ (für Eltern); „Fehler melden“ steht nur noch einmal da. Der DE/EN-Schalter verdeckt das Logo nicht mehr.
- **Start ohne Gedränge:** Rosis Begrüßung ist kurz, das Tagesgeschenk kommt erst danach, die Kamera zeigt Held und Haus schräg von der Seite. Ein gelber ⬇️-Pfeil schwebt über der nächsten Person, bis man mit jemandem gesprochen hat (`js/einstieg.js`).
- **Knöpfe nach und nach:** Ganz neue Spieler sehen den 🎉-Spaß-Knopf erst nach Kapitel 1 – dann mit „Neu!“-Glitzer.
- **Roter Faden zwischen den Welten:** Nach der Inselreise und nach jeder Inselgeschichte zählt Rosi die 🌟 Weltenlichter und schickt einen mit „👣 Weg“ zur nächsten offenen Welt (`istory.bridge()`). Beim **Fest der Welten** gibt es Feuerwerk und einen **Abspann** mit allen Welten und ihren Helden (`istory.credits()`).
- **🗓️ Wochen-Ereignis:** Jede Woche ein Thema (Piraten, Schnee, Tiere, Party, Regenbogen, Angeln) mit Tipp, passendem Wetter und Wochen-Ziel: 25 ⭐ sammeln → Wochen-Pokal +10 ⭐ und Sticker „Wochen-Held“. Steht im Aufgaben-Log 📋.
- **Mitspielen:** Die Mitspieler-Liste zeigt die Sticker-Zahl jedes Spielers und die gemeinsamen Aufgaben (Party, Wohnung besuchen, Herz schenken).
- **Schneller:** Kleine Objekte weit weg im Nebel werden nicht gezeichnet (am Handy früher, `?far=0` zum Vergleichen); das englische Wörterbuch (~290 KB) lädt nur, wenn Englisch gewählt ist – das Bündel ist rund 340 KB kleiner.
- Test: `tests/einstieg.mjs`.

### 🌀 Spiel-Portale, Welten-Shows und Freundschaft (November 2026)
- Portale zu anderen easygames-Spielen (`js/portale.js`): Regenbogenwelt → Gay Life!, Drachenwelt → AERU, Radiowelt → AnMaCha – Der Podcast, Stadt → Marktrausch, Taschi-Land → Taschi.
  Gemeinsame Rückfrage im Konsolen-Stil (`BI.portalAsk`, sichtbar obenauf, A/B/Escape), Reise-Übergang (`BI.portalGo`) und Portal-Modell (`BI.makePortal`). Links bleiben lokal (`../<spiel>/?from=bunteinsel`).
- Welten-Flair (`js/flair.js`): Regenbogen-Seifenblasen + Konfetti-Kanone, Glutfunken + kreisender Drache mit Drachenhorn, Equalizer-Ring + DJ-Pult, Werbe-Luftschiff + Stadtfest-Feuerwerk. Erste Show am Tag +1 ⭐.
- Freundschaft (`js/freunde.js`, `save.friends`): Herzen durch tägliches Reden, Geschenke (3 ⭐) und Blumen, Belohnung je Herz, Sticker 💞/💖. Tests: `tests/portale.mjs`, `tests/freunde.mjs`.

### 🎪 Themenbereiche, schönere Grafik, ruhiger Ton und Vite (Oktober 2026)
- **Minigolf ⛳** (neben der Fußball-Arena): 3 Bahnen mit Hindernissen und Windmühle. Richtung antippen, dann Kraft antippen; nach 6 Schlägen rollt der Ball von selbst ins Loch. Sterne je nach Schlägen, Sticker „Minigolf-Ass“.
- **Dino-Ausgrabung 🦕** (Rätsel-Insel): 6 Hügel je dreimal ausgraben, die Knochen wandern aufs Museums-Skelett, Professorin Fossi schenkt den Sticker „Dino-Forscher“.
- **Zuckerland 🍭** (Regenbogenwelt): Lolli startet die Bonbon-Jagd (12 Bonbons in 100 s), Zuckerwatte-Stand, Sticker „Naschkatze“.
- **Sternwarte 🔭** (Hauptinsel): 5 Sternbilder durch Antippen verbinden, Sticker „Sternengucker“. Alle vier stehen im „Wohin?“-Menü (Reiter Spiele), im Aufgaben-Log und im Handbuch/Lösungsbuch (`js/themen.js`, Test `tests/themen.mjs`).
- **Grafik ohne Low-Poly-Look**: weiche Normalen für runde Formen (`?soft=0` schaltet ab), Bäume mit Farbverlauf und runden Kronen, Wasser mit hellen Flachwasser-Säumen und wandernden Lichtstreifen (`?wasser=0`), runde Haustiere und Hunde. Kleine Teile verschwinden in der Ferne (Detailstufen `BI.DETAIL`, `?lod=0`) – 15–25 % weniger Dreiecke.
- **Ton ohne Ruckeln**: ein gemeinsamer Rauschpuffer statt neuer Puffer pro Geräusch, Stimmen-Begrenzer, Limiter am Ausgang, ausgedünnte Motor-/Sirenen-Automation, Ton pausiert, wenn die Seite im Hintergrund ist.
- **Stabilität**: Ein Fehler in einem Bild bringt das Spiel nicht mehr zum Stehen (die Welt wird weiter gezeichnet, der Fehler einmal gemeldet).
- **Vite** (`bunte-insel-src/`): Im Netz und in der App lädt das Spiel EINE verkleinerte Datei `js/bunte-insel.min.js` statt 89 einzelner Skripte (schnellerer Start). Lokal (localhost) oder mit `?dev=1` kommen die Einzeldateien, `?bundle=1` erzwingt das Bündel; fehlt es, springen die Einzeldateien ein. Nach jeder Änderung an `js/*.js`: `cd bunte-insel-src && npm install && npm run build` (die CI prüft mit `node bunte-insel-src/check-bundle.mjs`, Test `tests/bundle.mjs`).

### Moderner Figuren-Look und Gäste aus anderen easygames 🎮 (Oktober 2026)

- **Trickfilm-Look:** Figuren haben ein eigenes Material (`BI.charMat()`, Phong mit Licht pro Bildpunkt, leichtem Glanz und weichem Randlicht) statt der kantigen Eck-Beleuchtung. Kopf etwas größer (`BI.HEAD_K`), große glänzende Augen mit zwei Lichtpunkten, runde Bärte, Sonnenbrillen, Hutkrempen, Aufdrucke, Augenklappe, Feenflügel und Ringel statt flacher Klötzchen. Kopf und Augen feiner gerundet, sonst gleiche Geometrie-Sparsamkeit (ein Material, höchstens 7 Meshes pro Figur).
- **Gäste (`js/gaeste.js`):** 20 Figuren aus anderen easygames-Spielen (Vorbild: EASYCLASH-Kämpferliste) – Kiko und Lumi (KIKO), Hopsi (Wolkenhopser), Rudi und Zisch (Krawallvögel), Pingu, Einhorn, Panda (Hüpfstraße), Brumm, Funke, Quak (Kart Rush), Rauschi (Radio Maze), Rico, Marco, Andrew, Rosa, Lotte, Suki, Tüftlerin Zoe, Gisela Glanz. Tiere und Fantasiewesen baut `BI.makeBuddy` (runde Kugel-Wesen, Vögel, Tiere auf zwei Beinen) mit denselben Knochen und Bewegungen wie `BI.makeChar`; `makeChar({ buddy: … })` leitet automatisch weiter.
- **easygames-Treff** auf der Hauptinsel (`BI.GAESTE_TREFF`, im 🧭 Wohin-Menü, Schild 🎮): die Gäste laufen dort herum (`life.js`, Gegend `gaeste`), erzählen beim ersten Gespräch, aus welchem Spiel sie kommen (+1 ⭐ je neuem Gast), 8 Gespräche = Sticker „Gästefreund“. Alle Gäste sind auch als Vorlage spielbar.
- **Story-Modus roter Faden:** Das Ziel oben zeigt keine Aufgabe in einer noch gesperrten Welt, solange eine andere offen ist, und nach der Inselreise die nächste Welt zum Freischalten (bzw. die Inselgeschichte der aktuellen Insel).
- Prüfung: `node bunte-insel/tests/characters.cjs`, `tests/gaeste.mjs`, `tests/storyfaden.mjs`.

## Figuren-Grafikupdate

Das gemeinsame Figurenmodell nutzt jetzt glatte Oberflächen, abgerundete Körperformen, zusammenhängende Röcke, gebogene Brillengestelle, lesbare Augen und geschwungene Münder. Alle 23 Frisuren lassen den Augenbereich frei. Inselbewohner erhalten unterschiedliche Frisuren; Kinder größere Kopfproportionen. Namensschilder werden mit höherer Auflösung gezeichnet; Auf Handys spart die 3D-Darstellung Kantenglättung zugunsten einer gleichmäßigeren Bildrate.

`js/characters.js` ergänzt `util.js` und muss danach geladen werden. Die bekannten Optionen sowie `group`, `armL`, `armR`, `legL`, `legR`, `remote`, `pose`, `dance`, `sit` und `punch` bleiben erhalten. Beim Wechseln der Spielfigur werden die alten Geometrien und Namensschilder freigegeben. Spielstände werden unverändert gelesen.

Prüfung: `node bunte-insel/tests/characters.cjs` (nutzt die eigene Three.js-Kopie unter `bunte-insel/vendor/`). 80 Figuren-/Kleidungsvarianten, endliche Geometrie, Animationsschnittstellen, maximal sieben gebündelte Meshes und freie Augen bei allen Frisuren. Eine separat gerenderte Modellübersicht wurde visuell geprüft; ein vollständiger WebGL-Spieltest war in der Entwicklungsumgebung nicht verfügbar. Die tatsächliche Mobilgeräte-Performance wurde nicht gemessen.

### Stadtgestaltung (Oktober 2026)

Helle gepflasterte Gehwege auf der Hauptinsel und im Stadtviertel, Fenster mit Rahmen und Sprossen, Blumenkästen, Ecksteine, Dachziegel-Reihen und Firstleisten. Abgestimmte Wiesenfarben, türkisfarbener Seerand und fünfblättrige Blumen. Neue Gebäudedetails verwenden die vorhandenen Batches; Dachdetails werden beim Betreten zusammen mit dem Dach ausgeblendet. Layout, Kollisionen und Speicherformat bleiben unverändert.

Validierung: JavaScript-Syntax und Geometrieaufbau mit Three.js r128 geprüft; Vergleich der 46 begehbaren Gebäude sowie Kollisions-, Straßen- und Fahrzeugdaten vor/nach der Änderung (Park/Kino im isolierten Test ausgeklammert). Gleiche Anzahl Meshes; zusätzliche Geometrie. Kein vollständiger Browser-/Mobiltest in dieser Umgebung.

### 🐉 Drachenhöhen (Insel im Süden, Brücke ab der Hauptinsel)

Eine eigene Drachen-Welt mit Steinbrücke, Tor, Plaza, Berg- und Kristall-Landschaft und eigener Musik. Highlights:

- **Zündel** – ein kleiner, tollpatschiger Drache (eigene Figur, eigener Name) folgt dir, speit Feuer und hat ein Menü: Reden, Feuer, Flattern, Kuscheln, Freudentanz. Als Statue steht er auf der Plaza.
- **6 Fackeln** anzünden → das **Himmelstor** öffnet sich → Minispiel **🐉 Drachenflug** (Ringe durchfliegen, 💎 sammeln, Gewitterwolken ausweichen; auch im 🎮-Menü).
- **6 Kristall-Freunde** mit Zündels Flamme befreien, **Funkelsteine** einsammeln (Wert 1/2/5/10), **4 Aufwinde** und **8 Flugringe** der Reihe nach.
- **🪽 Drachenflügel** (Flügel-Ständer): Gadget zum Gleiten (Sprung-Knopf in der Luft halten), auch auf der ganzen Insel nutzbar.
- **🐲 Reit-Drache**: Auf dem Landeplatz neben der Plaza steht immer ein großer Drache. Mit E aufsteigen, mit Steigen/Sinken und Lenken über die ganze Bunte Insel fliegen, Hupe = Feuer speien. Beim Aussteigen bleibst du dort, wo du bist; der Drache fliegt zurück an seinen Platz.
- 4 sprechende Figuren, Fortschritt im 📋 Aufgaben-Log („🐉 Drachenhöhen“).

Urheberrecht: Die Welt ist von Drachen-Abenteuerspielen *inspiriert*, übernimmt aber nur allgemeine Ideen (Edelsteine sammeln, Feuer speien, gleiten, Freunde befreien). Figuren, Namen, Gestaltung, Musik und Spiel sind komplett eigen; keine Logos, Namen oder Originalfiguren. Keine Verbindung zu den Rechteinhabern; keine Rechtsberatung.

Dateien: `js/drachen.js` (Welt, Zündel, Logik), `js/gadgets.js` (Flügel), `js/minis2.js` (Drachenflug), `js/themes.js` (Musik).

### 🐕 Fellnasen-Mobil (Fellretter-Bucht)

In der Fellretter-Bucht steht ein fahrbares **Fellnasen-Mobil**: ein blauer Streifenwagen, der aussieht wie Blitz (Hundegesicht mit Schnauze, Schlappohren, Wedelschwanz) und einen dreifarbigen Lichtbalken hat. Mit E einsteigen und fahren; die Sirene (🚨-Knopf) mischt Polizei, Rettungswagen und Feuerwehr, die Hupe bellt. Eigenes Design, keine Originalfahrzeuge.

### 🐾 Haustier-Zuhause und Maskottchen-Partner

Dein Haustier wartet standardmäßig an deiner Wohnung. Mitnehmen ist freiwillig: E beim Tier (oder in der Garderobe unter „🐾 Haustier“ → „Mitnehmen“ / „Zu Hause lassen“). An der eigenen Wohnungstür kannst du es wieder dalassen. Maskottchen aus anderen Welten (Zündel in den Drachenhöhen, Willi im Dampfer-Hafen) wählst du im Gespräch mit „🎒 Als Partner mitnehmen“. Sie begleiten dich dann überall und stehen danach in der Garderobe zur Auswahl.

Auch die **Pappnase** schwebt standardmäßig an der Wohnung: E an der Pappnase nimmt sie mit, an der Wohnungstür lässt du sie wieder da; in der Garderobe wählst du sie ab („🎈 Pappnase“) oder schaltest „Mitnehmen / Zu Hause lassen“.

**Welt-Währungen:** Was du in einer Welt sammelst, wird in Sterne ⭐ getauscht, die überall (z. B. in den Shops) gelten. Drachenhöhen: Funkelsteine zählen Wert 1/2/5/10, je 10 Wert gibt sofort 1 ⭐.

### 👗 Charakter-Studio & Kleiderschrank (modernisiert)

Bottom-Sheet statt Vollbild-Karte: die Figur bleibt oben sichtbar (auch im Kleiderschrank), der Fertig-Knopf überdeckt nichts mehr, Reiter mit großen Icons, Optionen in übersichtlichen Karten, größere Farbfelder. Der Name steht nur noch im Reiter „Figuren“. Der Kleiderschrank öffnet direkt bei „Kleidung“. Neu: **Outfits** (bis 6 Kleidungs-Kombis speichern, per Tipp anziehen, Zufalls-Outfit), gültig für alle deine Figuren.

### 🏗️ Bauland & Block-Bauen (Minecraft-/Roblox-Mix)

Neue Insel **Bauland** im Nordosten (Brücke von der Hauptinsel, 🧭 → Bauland): Radius 150 m, etwa dreimal so groß wie die anderen Welten, mit Tor, Plaza, Werkbank (E = Bauen starten), Beispielbauten, Bewohnern, eigener Musik und dem Highlight-Spiel **🏗️ Pixel-Plan** (Merkspiel; Spielautomat an der Plaza).

**Baumenü neu** (B oder 🏗️): Bottom-Sheet mit Reitern, Karten und großen Knöpfen: ✔ Bauen, ⛏ Weg, ↶ Zurück (letzte 60/120 Schritte), ⟳ Drehen (Bauteile), ▲/▼ Höhe (Blöcke), 🧹 Alles. Zwei Bauarten:
- **Bauteile** (wie bisher, 4-m-Raster: Wände, Möbel, Garten …) – jetzt auch im Bauland erlaubt.
- **🧊 Blöcke** (nur im Bauland): 1-m-Würfel stapeln (bis 32 m hoch, bis 12 000 Blöcke), man läuft darauf und stößt an Wände (Stufen von 1 m gehen automatisch). 30 Blocksorten: Natur, 8 Wollfarben, Gold, Glas, Neon, dazu **Sprungblock**, **Lavablock** (zurück zum Start) und **Startblock** 🚩. Tippen auf Boden oder Block zielt (der neue Block entsteht an der angetippten Seite), Meilensteine bei 25/100/300/1000/3000 Blöcken geben ⭐. Wird im Spielstand gespeichert (nicht mit Freunden geteilt).

Technik (sparsam): Blöcke liegen in 16×16-Stücken, nur geänderte Stücke werden neu gebaut, verdeckte Flächen werden weggelassen; Kollision läuft direkt über den Block-Raster (kein Collider pro Block). Dateien: `js/bauland.js`, `js/voxel.js`, `js/build.js` (Zurück), `js/minis2.js` (Pixel-Plan).

### 🖼️ Vorschaubilder statt Symbolen

Auswahl-Knöpfe zeigen jetzt ein kleines 3D-Bild des echten Teils: Frisuren, Hüte, Kleidung, Schuhe, Gesichts- und Körperformen, Bart, Brille, Zubehör, Vorlagen/eigene Figuren, Haustiere sowie alle Bauteile und Blöcke im Baumenü. `js/thumbs.js` rendert mit einem kleinen Extra-Renderer (128×128) erst, wenn ein Reiter sichtbar ist, je ein Bild pro Takt (kein Ruckeln) und merkt sich jedes Bild für die Sitzung; fällt WebGL aus, bleibt das Emoji als Platzhalter stehen.

### 🔱 Atlantis – die Stadt unter der Erde

Eingang: eine **breite Steintreppe an der Südküste der Hauptinsel** (neben dem Steg, 🧭 → Atlantis): sie führt 5,5 m nach unten in einen überdachten Gang; am Ende geht es nahtlos nach Atlantis, und zurück läuft man die Treppe in der Stadt hinauf (kein Knopfdruck nötig). Die Stadt liegt in einer eigenen Höhle (Kuppel mit Kristallsternen) und ist nach der alten **Sage von Atlantis** (Platon, gemeinfrei; ob es Atlantis gab, weiß niemand) gebaut: Ringe aus Land und Wasser mit Brücken, in der Mitte ein Stufenberg mit Tempel und dem „Herz von Atlantis“. Alles Konkrete ist eigen erfunden.

Was es sonst nirgends gibt: **Aqua-Gleiter** (schwebende Fahrzeuge), **Schwerelos-Halle** (Mondschwerkraft, riesige Sprünge), **Kristall-Harfe** (8 Kristalle anschlagen, links nach rechts = Bonus), **Hologramm-Archiv** (die Sage in 5 Bildern, kindgerecht, als Sage gekennzeichnet), **Orichalcum-Splitter** (72 Stück, je 10 = 1 ⭐), **Delfin-Drohnen** und **Leuchtquallen**, Highlight-Spiel **💧 Strömungs-Rätsel** (Leitungs-Puzzle, Spielautomat im Ring). 5 Bewohner, eigene Musik, Einträge im Aufgaben-Log.

Sparsam: eigene Meshes, nur in der Nähe sichtbar; unter der Erde werden die großen Hauptwelt-Meshes, Himmel, Wolken und Wetter ausgeblendet. Dateien: `js/atlantis.js`, `js/world.js` (Laufregeln), `js/minis2.js` (Rätsel), `js/vehicles.js` (Gleiter).

### 🌙 Zotik – Lunaris, das Dorf am Mondblick (eigenes Rollenspiel-Universum)

Zotik ist Ricos eigenes 3D-Rollenspiel (Ordner `../zotik`). Die Welt in der Bunten Insel folgt dem **aktuellen Zotik-Spiel** (Kapitel 1 „Der erste Riss“), in Optik und Inhalt: Lunaris liegt als Insel **südlich der Hauptinsel**, man läuft über die **Brücke am Steg** (oder 🧭 → Zotik). Die Lichtsäule vom Schloss auf der schwebenden Insel ist schon von der Hauptinsel aus zu sehen.

- **Dorf am Mondblick:** Kristallbrunnen auf dem gepflasterten Platz, Wirtshaus „Mondschein“, Tränke-Laden, Magieladen (begehbar), Boros Schmiede (Ausrüstung), Markt am Nordweg, Brunnen, Laternen, Trittstein-Wege mit Randsteinen.
- **Mondwald (Süden):** blaue Mondtannen, türkise Kugelbäume, leuchtende Mondbäume, rosa Fantasiebäume, lila Gräser, Glühwürmchen. **Mondtor** mit drei Mondsteinen, am Ende das **Risstor** mit dem **Mondwolf-Alpha**.
- **Professoriums Werkstatt (Westen):** Messing-Kuppel mit Leuchttür und Antenne; davor parkt die **Nautilux**.
- **Camp der Weltenreisenden (Nordwesten):** Lagerfeuer mit Lyra, Nia und Rovan, zwei Zelte.
- **Mondblick-Hügel:** 8 begehbare Fels-Terrassen, oben der Mondturm (begehbar). **Weltentor-Platz:** 6 Tore (nach der Quest) und das große Tor ins Zotik-Spiel. **Schwebende Inseln** am Himmel, die größte mit Schloss.
- **Figuren nach den Master-Sheets:** Mira (blaue Haare, Mondschmuck), Professorium (Fliegerbrille, Technikrucksack), Lyra (rosa Wellen), Nia (grünes Haar), Rovan (blaues Hemd), Boro, Elwen, Sari, Pip, Finn, **Moosling Felli** (Partner).
- **Quest „Der erste Riss“** (kindgerecht, niemand wird besiegt): Mira am Brunnen → 3 Mondkräuter → 5 Riftlinge mit Licht beruhigen → Professorium (Mondlaterne) → Mondsteine auf Vollmond 🌕 → Mondwolf am Risstor (**Elementar-Kampf**, danach ist er ein Freund) → Mira berichten (+10 ⭐, Weltentore offen). Im 📋 Aufgaben-Log und als Inselgeschichte.
- **Währung Splitter 💠:** 48 Splitter, **10 Splitter = 1 ⭐**.
- **Freie 3D-Modelle:** Häuser, Markt, Brunnen, Wachturm, Schloss (KayKit Medieval Builder, CC0) und Fantasiebäume, Gräser, Lampen, Torbogen (Wizp, CC0) – dieselben Pakete wie im Zotik-Spiel, gebacken in `models/welt.bin` und erst in der Nähe geladen (`models/LIZENZEN.md`). Bis dahin (oder mit `?deko=0`) einfache Ersatzformen.
- Dateien: `js/zotik.js`, `js/deko.js` (Modelle), `js/world.js` (Laufregeln), `js/minis2.js` (Elementar-Kampf), `js/vehicles.js` (Nautilux), `js/themes.js` (Musik „Lunaris“). Test: `tests/welten.mjs`, `tests/zotik.mjs`.
- **Rechtliches:** Zotik, seine Welt und alle Figuren sind Ricos eigene Erfindung; von Fantasy-Spielen sind nur allgemeine Ideen (schwebende Inseln, Weltentore, Elementkreis) übernommen. Keine Rechtsberatung.

### 📻 Funkwelle – die Radio-Welt (13 Sender mit Live-Stream)

**Lage:** Insel im **Südosten der Hauptinsel**, erreichbar über eine **Brücke** (oder 🧭 → Funkwelle) – wie die anderen Welten, ohne Portal, mit normalem Tag-und-Nacht-Himmel. Im Kreis um den Funkturm liegen **13 Sender-Plätze**, je mit
- **Logo-Statue** (Logo des Senders auf schwingender Tafel, Sockel, Lichtsäule),
- **Bildschirm** mit Sendername, Logo, Equalizer und „Jetzt läuft“ (E am Bildschirm öffnet das **Visual Radio** – die TV-Seite aus `ricorewi-radio` (`https://ricorewi-radio.de/visual-radio-tv.html?station=<sender>&app=1`, Cover, Songtext, Musikvideo) als Fenster; der Ton kommt vom Radio der Spielwelt; „im neuen Tab“ als Ausweg),
- **Radio**: E = Sender einschalten (Stream `https://stream.laut.fm/<sender>`), nochmal E = aus. Es läuft immer nur ein Stream; die Lautstärke hängt von der Entfernung zum Radio ab, außerhalb des Bereichs wird es leise und der Stream pausiert (spart Daten), beim Verlassen der Welt stoppt er. Die Spielmusik wird beim Radiohören leiser.
- **Sterne:** 20 Sekunden einem Sender zuhören = +1 ⭐ (alle 13 = +10 ⭐), Visual Radio ansehen = +1 ⭐, **Noten 🎵 sammeln: 10 = 1 ⭐**. Highlight-Spiel am Automaten: **Frequenz-Dreher** (Timing: Nadel im leuchtenden Bereich stoppen).
- **Einstellungen** in `js/radio.js` (`BI.RADIO`): Sendernamen/Stream-Namen (`stations`), Visual-Radio-Adresse (`visual`), laut.fm-Logo (`radio/lautfm.png`). Logos liegen verkleinert in `radio/logos/` (aus `anmacha-snake/logos`).
- Sender-Namen und Logos gehören ihren Betreibern (RicoReWi Radioportal); laut.fm ist der Streaming-Betreiber.

### 🔧 Fixes: Brücken, Dampfer, Doppelsprung
- **Regenbogen-Brücke:** Der Zaun des Streichelzoos versperrte das Brückenende – das Eselgehege hat jetzt ein Tor zur Brücke.
- **Dampfer-Hafen:** Der Dampfer ist begehbar (Gangway vom Kai, Deck, Weg um die Aufbauten).
- **Doppelsprung für alle:** zweimal Springen drücken, auch im Lauf; keine Zubehör-Pflicht mehr.

### 🐾 Mehr Leben in jeder Welt

Jede Welt hat jetzt eigene Bewohner und Tiere passend zum Thema – gefüllt wird eine Welt erst, wenn man ihr nahekommt; bewegt und gezeichnet wird nur, was in der Nähe ist (Sparmodus: kürzere Sichtweite). Bewohner mit Menschengestalt kann man ansprechen. Zusätzlich kommen je Themenwelt zwei eigene, ansprechbare Bewohner mit zweisprachigen Dialogen dazu; sie werden wie die übrigen Figuren erst in der Nähe geladen.
- 🏝️ **Hauptinsel:** Jogger, Wanderer, Gärtner, Hunde, Katzen, Hoppel-Hasen, Eichhörnchen, Igel, Tauben, Schmetterlinge, Möwen, Strandkrabben.
- 🏙️ **Stadt:** Geschäftsleute, Touristen, Straßenmusiker, Tauben, Katzen, Hunde.
- 🎡 **Freizeitpark:** Kinder, Clowns, Bärchen-Maskottchen, Tauben, Eichhörnchen, Schmetterlinge.
- 🌈 **Regenbogenwelt:** bunte Feiernde, Einhörner, Schmetterlinge, Möwen.
- 🎬 **Dampfer-Hafen:** Matrosen und Hafenarbeiter in Schwarz-Weiß, Dampfer-Mäuse, Möwen.
- 🐶 **Fellretter-Bucht:** Hunde, Welpen, Katzen, Hasen, Fellretter und Tierärztin.
- 🐉 **Drachenhöhen:** Babydrachen, Ritter, Zauberer, Fledermäuse.
- 🏗️ **Bauland:** Bauarbeiter, Roboter, Rehe, Hasen, Tauben, Schmetterlinge.
- ⭐ **Lunaris:** Mooslinge, Fuchsleute, Wächter, Gelehrte und Händler, Irrlichter.
- 📻 **Funkwelle:** DJs, tanzende Fans, Roboter, schwebende Noten.
- 🔱 **Atlantis:** Meerleute, Fischschwärme, Quallen, Krabben.
- Quelltext: `js/life.js`.

### 🚚 Umziehen im Baumenü + Fahrzeuge für jedes Haus

- **Umziehen:** Im Baumenü (B) gibt es den Reiter **🚚 Umzug**. „🏡 Wohnung hierher“ stellt deine Wohnung an den Cursor (die Tür steht am Cursor; das Vorschaubild zeigt den Grundriss, rot = kein Platz, grün = frei). Die Wohnung hat dort dieselben Zimmer, Eltern, Bett, Kleiderschrank und Spielkiste; Zuhause (Start, 🧭 „Meine Wohnung“, Haustier, Pappnase) zieht mit. „🏢 Zurück ins Haus Sonnenschein“ stellt alles wieder zurück. Gespeichert wird nur die Lage; andere Spieler sehen weiter dein altes Zuhause. Platz gibt es auf freien Flächen der Hauptinsel und im Bauland (nicht auf Straßen, Gleisen, Wasser oder zwischen Gebäuden).
- **Fahrzeuge:** Zu jedem Haus gehören eine **Limousine** (lang, glänzend), ein **Rutschauto** (Kinder-Flitzer) und ein **Hubschrauber**. Beim Haus Sonnenschein stehen Limousine und Rutschauto hinter den Gleisen, der Hubschrauber hinter dem Haus. Lässt du ein Fahrzeug stehen und bist über 14 m weg, rollt es nach 20 Sekunden von selbst zurück vors Haus (nach 90 Sekunden auch, wenn du näher bist). Beim Umziehen kommen deine Fahrzeuge mit.
- Dateien: `js/home.js`, `js/world.js` (`BI.buildFlat`, `BI.homeSpawns`), `js/build.js` (Reiter Umzug), `js/vehicles.js` (Limousine, Rutschauto), `js/main.js` (Rückkehr).

### 🎤 Popstar Kay und 🦊 Zotik (neue Vorlagen, für alle wählbar)

- **Popstar Kay**: eigene Figur im Glam-Rock-Stil (helle Strubbelfrisur, dicke Brauen, Ziegenbart, Septum-Ring, Ketten, oranger Mantel) mit **Regenbogen-Pride-Shirt**. Nur der Look ist angelehnt, die Figur ist frei erfunden und trägt keinen Namen einer realen Person.
- **Zotik**, der Weltenhörer (eigene Erfindung): Fuchs-Mensch mit spitzen Ohren, heller Schnauze, buschigem Schwanz, grünem Schal, Lederriemen, Rucksack und fingerlosen Handschuhen.
- Beide stehen bei den Vorlagen im Charakter-Studio und sind damit für jeden Spieler (auch im Mehrspieler) auswählbar. Neu im Studio unter Zubehör: **🦊 Fuchs** (Ohren, Schnauze, Schwanz in der eigenen Hautfarbe) und **🏳️‍🌈 Regenbogen-Shirt**; neue Hautfarben Fuchs-Orange und Silber.

### 🗝️ Schlüsselreich – die Lichtschlüssel-Insel (Westen)
Eigene, frei erfundene Abenteuer-Insel (Welt "Herzlicht", eigene Musik): riesige Statue des **Lichtwanderers Lio** auf dem Glasmosaik-Platz, fünf Gebiete mit je einem **Schlüsselloch** (Strand der Freunde, Dämmerstadt mit Uhrturm/Eis/Sonnenhügel, Kristall-Burg mit Licht-Rätsel, Wald der Schatten, Schleier-Turm), ~30 Figuren (Meister Orrin, Rivo, Luma, Pico, Bruno, Wuscheln …).
- **Keine Gegner mehr im Schlüsselreich**: Die Schattenwächter sind jetzt **steinerne Statuen** links und rechts vom Tor der Herzen (begrüßen = +1 ⭐). Ihre wilden Brüder leben auf der **Wald-Insel** (siehe unten).
- **Mitmachen**: **Lichtzauber** (Aktionstaste / Spaß-Aktion) zündet die Laternen der Insel an (12 → +2 ⭐), **8 Glühpilze** im Wald der Schatten öffnen das Schlüsselloch Wald, **Sternfrüchte, Pilze, Laternen und Sterne** geben 💎 Herz-Kristalle für den **Wuschel-Laden** (5 Lichtschlüssel-Aussehen).
- **Autos fahren hier**: Ringstraße um den Platz mit Zufahrten zu Strand, Dämmerstadt, Burg, Wuschel-Dorf, Wald und Hafen (Straßen = volle Fahrt). Ein Auto und ein Taxi stehen am Strand-Eingang; **12 Sterne auf der Ringstraße** einsammeln (zu Fuß oder mit dem Auto) = Runde geschafft.
- Alle fünf Schlüssellöcher offen → **Tor der Herzen** → Feuerwerk, ⭐ und Sticker „Lichtwanderer“.
- **Wald-Insel** (früher Verbotener Wald): Hier treffen sich jetzt die **Gegner aller Welten** – Glibbi, Stachli, Pilzling (Hauptinsel), **Dunkelwichtel** und **Dunkelriese** (Schlüsselreich), **Moosling, Dornenwolf, Frostgeist, Lavadrache** (Zotik – Lunaris) – plus Boss Waldgeist. Test: `tests/wald.mjs`.
- Highlight: **Schlüsselschwert-Mobil** (fliegendes Fahrzeug, am Sternen-Hafen oder per "Rufen"), 2 Spiele + 2 Automaten, Sticker, Aufgaben-Log, Wohin-Menü, Sammeln (Angeln am Rand).
- Test: `node bunte-insel/tests/schluessel.mjs`

### 📺 Fernseher-Modus: Handy/Tablet als Controller (+ Splitscreen)
Die Bunte Insel läuft am Fernseher/Computer, Handys und Tablets werden zum Controller (bis zu 4 Spieler).
- **Starten:** am Smart-TV/Browser `…/bunte-insel/?tv=1` (öffnet von selbst den TV-Modus) oder im Titelmenü „📺 Am Fernseher spielen“. Der Fernseher zeigt **QR-Code + 4-stelligen Code**; am Handy scannen (öffnet `controller.html`) oder Code eingeben. Verbindung direkt per WebRTC/PeerJS (Internet nötig, kein Server).
- **Controller (nur das Nötigste):** Stick (erscheint unter dem Daumen), große Tasten **Aktion** (zeigt dieselbe Beschriftung wie am Fernseher: Einsteigen, Hallo, …), **Springen/Turbo/Steigen**, **Hallo/Hupe**, **Aktion 2** (nur wenn nötig, z. B. Sirene, Baum hauen), Wischen rechts = Kamera. ☰ öffnet: Spaß, Wohin?, Tasche, Aufgaben, Pause, Zeiger, Splitscreen, Kamera, Trennen.
- **Spieler 1** steuert die Hauptfigur mit allem (Fahrzeuge, Aktionen, Spiele). In Menüs/Fenstern am Fernseher schaltet der Controller automatisch in den **Zeiger-Modus** (Stick bewegt den Zeiger, Aktion = Klick, Springen = Zurück, Wischen = Scrollen).
- **Spieler 2–4** sind Mitspieler-Figuren: laufen, rennen, springen, winken, tanzen (bleiben bei Spieler 1; weit weg → werden zurückgeholt). **Mitfahren:** Sitzt Spieler 1 in einem Fahrzeug, zeigt der Controller „Mitfahren“; Mitfahrer sitzen auf den Plätzen, gefahren wird nur vom Fahrer (alle bewegen sich gemeinsam, eigene Kamera folgt dem Fahrzeug), Hupe möglich. Steigt der Fahrer aus, steigen alle mit aus.
- **Splitscreen** (am Handy ☰ oder am Fernseher): 2 Spieler nebeneinander, 3–4 geviertelt, jeder mit eigener Kamera.
- Test: `node bunte-insel/tests/tv.mjs` (TV + 2 Controller über Fake-PeerJS).

### 🛠️ Grafik-Diagnose (`?dbg=1`)
Hängt man `?dbg=1` an die Adresse (`…/bunte-insel/?dbg=1`), zeigt das Spiel oben Daten der Grafikkarte (GPU, WebGL-Version, Tiefenpuffer-Bits, Nebel, Kamera) und unten Schalter, mit denen sich einzelne Dinge live ein-/ausschalten lassen (Nebel, Tiefenversatz, Sichtkegel-Test, Zotik-Insel, Wasser, Himmel, Kamera-Nahebene). So lassen sich Darstellungsfehler auf echten Geräten eingrenzen. Im normalen Spiel wird nichts davon geladen.

### 🏖️ Badestrand & Wasserpark (Südosten der Hauptinsel)
Sauberer Zugang: Holzsteg mit Torbogen und Tafel (🧭 „Badestrand & Wasserpark“) führt vom Gras über den Sand bis ins Meer. Im Meer kann man **schwimmen** (Schwimm-Pose, langsamer, Spritzer) – begrenzt durch eine Bojen-Leine. Strand: Schirme, Liegen, Eis-Kiosk 🍦, Bademeisterin Maja (Tipps). Wasserpark: Anlegesteg + Plattform, **Rutschen-Turm mit zwei Rutschen direkt ins Meer** (Riesenrutsche, Wellenrutsche; Leiter = Aktionsknopf), **Hüpfburg** 🏰 und **Luftkissen** (Riesen-Trampolin) zum Draufhüpfen, Hüpf-Pfad aus schwimmenden Platten. Sticker: Seepferdchen, Hüpfburg-Held, Wasserpark-Profi. Code: `js/badestrand.js` (`BI.BADE` Geometrie, `buildBadeGround`, `createBade`), Test: `tests/badestrand.mjs`.


### 🎠 Märchenland: Märchenpark-Gefühl & viel Mitmachen
Neu in `js/maerchenplus.js`: **Märchen-Karussell** 🎠, **Schwanenboot** 🦢 durch die Perlenlagune, **Eisrutsche** 🛷 vom Frostgipfel-Gipfel, **Schloss-Show** 🎆 (Pult vor dem Schloss: Lichtstrahlen, Feuerwerk, Musik), **Märchen-Umzug** 🎭 (Wagen + tanzender Willi, alle ~3 Minuten oder am Pult; 8 Sekunden mitlaufen = ⭐), **Stempelheft** 🔖 (10 Orte besuchen), **Willi umarmen** 💛, **Popcorn-Wagen** 🍿, **Mausohren-Laden** 🐭 (Mausohren aufsetzen), Fähnchen-Girlanden an der Hauptstraße. 7 neue Sticker, 9 Aufgaben. Test: `tests/maerchenplus.mjs`.
**Wald-Insel** (früher Verbotener Wald) bekommt Trickfilm-Gegner (eigene Namen, inspiriert von Abenteuern in vergessenen Zeichentrick-Welten): **Tintenklecks**, **Käfer-Roboter**, **Verdünner-Geist**, **Skizzen-Wicht** und als dritter Boss **Der große Klecks** (neben Waldgeist und Dunkelriese); Tintenpfützen am Boden. Sticker „Klecks-Bezwinger“ und „Trickfilm-Held“.


### 🧽🦀 Schwammi-Bucht – die Unterwasser-Stadt-Insel (hoher Norden)
Eigene, frei erfundene Insel (nur INSPIRIERT von Trickfilm-Serien am Meeresgrund – eigene Namen und Formen): **Schwammi**, **Sternchen**, **Tadeus Tintenfuß**, **Sunny das Eichhörnchen**, **Käpt'n Zangenfuß**, **Winzling Plankto**, Meeresmann & Napfschnecken-Bub, Frau Kugelfisch, Hummer-Lenny u. a. (12 Figuren), Musik „Meeresgrund-Sommer“. Code: `js/schwamm.js`, Test: `tests/schwamm.mjs`.
- **🦀 Die Knusper-Krabbe** (Schiffsrumpf-Restaurant, begehbar): an der **Theke Speisekarte** – Krabbenburger, Quallen-Shake, Algen-Pommes, Seetang-Salat, Muschel-Eis. **🍽️ Essen** = du setzt dich an einen Tisch und isst; **🎒 Mit** = ins Rucksack (Burger heilt +70 ❤️, Shake +40 ⚡ auf der Wald-Insel). Bezahlt wird mit ⭐, jede 5. Mahlzeit ist gratis (Treuekarte). Quallen-Gelee gegen ⭐ abgeben.
- **🍔 Burger selber braten**: am Grill hinter der Theke → Mini-Spiel (Fleisch im richtigen Moment wenden = grüner Ring, Zutaten in Bestell-Reihenfolge stapeln, Brötchen drauf).
- **🪼 Quallenfischen** im Quallenfeld (Aktionstaste = Kescher), **Schwammis Fruchthaus** (klingeln, Schneckerich streicheln – „Miau“), **Sternchens Stein** (hochheben), **Tadeus' Steinkopf** (Klarinette hören), **Sunnys Luftkuppel** (Karate-Puppe, 10 Schläge = ⭐), **Eimerchen** von Plankto.
- **🛁 Wannen-Mobil** (Meeresmann & Napfschnecken-Bub): fahrbare Badewanne am Heldenheim; nach dem Aussteigen fährt sie von allein zurück zum Standplatz.
- **Wald-Insel** (früher Verbotener Wald): **Winzling Plankto** (schnell, klein) und sein **Riesen-Roboter** (4. Boss) greifen an; Sticker „Plankto-Bezwinger“. 5 neue Sticker, 8 Aufgaben.


### 🗿⚔️ Rätsel-Insel der Uralten – Rollenspiel-Abenteuer (Südwesten)
Eigene Insel, INSPIRIERT von klassischen 16-Bit-Rollenspielen mit Rätsel-Verliesen und Kapselmonstern (Lufia 2: Werkzeug-Rätsel mit Bomben/Bogen/Enterhaken, Kapselmonster, Uralte Höhle, schwebende Titanen-Festung, Schmieden) – aber mit **eigenen Namen und Formen**: Held Milo, Sela, Gunnar, Alchemist Arto, Kapselmeisterin Pim, Schmied Brokk u. a. (12 Figuren), Musik „Heldenreise“. Code: `js/raetsel.js`, Test: `tests/raetsel.mjs`.
- **🏯 Prüfungsturm** (3 Kammern, Tore): **Truhen** geben Werkzeuge → 💣 Bomben (Vorhalle), 🏹 Bogen (nach dem **Block-Rätsel**: Block 2 m weise auf die Bodenplatte schieben, Altar = zurücksetzen), 🔷 **Kristall** mit Pfeil treffen (Brücke über das Becken + Tor), rissige Wand **sprengen** → 🪝 Enterhaken, **über den Abgrund** zum Schatz. Aktionstaste wählt automatisch das passende Werkzeug. Zustand wird gespeichert.
- **🥚 Kapselmonster** (Feuer/Wasser/Wind): Ei am Kapsel-Schrein wählen, mit Essen aus dem Rucksack **füttern → 5 Entwicklungsstufen**, folgt dir überall und **kämpft auf der Wald-Insel mit**.
- **⚒️ Schmiede**: Schwert verbessern (Holz → Eisen → Silber → Runen → Titan, +18 % Schaden je Stufe auf der Wald-Insel), in der Hand sichtbar.
- **🕳️ Uralte Höhle**: Mini-Spiel im Nebel – Truhen 🎁 sammeln, Schleimis 👾 ausweichen, Treppe 🪜 finden, immer neue Stockwerke.
- 6 rote/blaue **Schatztruhen** rund ums Dorf (eine hinter einem Fels, den man sprengen muss), schwebende Titanen-Festung am Himmel, 12 Aufgaben, 7 neue Sticker.
- **Wald-Insel** (früher Verbotener Wald): 5. Boss **Titan Kron** (steinerner Riese).
- **Strand & Meer überall**: man kann jetzt von jedem Strand der Hauptinsel und aller Inseln ins Meer und rundherum **schwimmen** (keine unsichtbaren Mauern mehr, `tests/meer.mjs`). Märchenland: breite Basar-Gassen, **Märchen-Taxi** (Taxifahrer Theo) mit Straße.

### 🏔️ Neue Gebiete und Bewuchs (`js/gebiete.js`, `js/gebiete-bau.js`, `js/bewuchs.js`)
- **19 Gebiete**, je eins hinter einer Brücke pro Welt (`BI.GEBIETE`): begehbarer Berg (`G.hoehe(u, v)`), Wahrzeichen (`BI.GEB_BAU`), Rutsche, Seilbahn, Achterbahn oder Riesenrad, Sprungpolster, Bewohner, 8 Fundstücke. Spielstand `save.geb` (`v` entdeckt, `g` Gipfel, `r` Fahrt, `s` Fundstücke, `m` gemeistert).
- Gezeichnet wird erst in der Nähe (unter 210 m), weit weg wird der Speicher wieder frei. Neue Welt = neuer Eintrag in `LISTE`, `BI.GEB_FARBE`, `BI.GEB_BAU` und `TEXTE`.
- **Laternen je Welt** (`BI.LATERNEN`, `BI.laterne`): aus schlichten Leuchtkugeln werden Laternen passend zur Welt.
- **Bewuchs**: Baumgruppen, Blumen, Gras, Farne, Pilze und Felsen auf freien Wiesen aller Inseln, immer an denselben Stellen, nie auf Wegen, vor Türen, auf dem Bauplatz oder dem Fußballfeld.
- Tests: `tests/gebiete.mjs` (alles zu Fuß erreichbar, Fahrten, Belohnungen), `tests/bewuchs.mjs`.

### 🚪 Gebäude betreten – Open-World-Prinzip (`js/innen.js`)
- **Möbel-Baukasten** (`js/moebel.js`, rund 120 Möbel) + **Grundrisse, Zimmer, Etagen, Licht, Bewohner** (`js/stuben.js`: `BI.GRUNDRISS`, `BI.ZIMMER`, `BI.INNEN_LEUTE`) + **Mitmach-Stationen** (`js/raumspiele.js`: 13 Stationen, je 3 Stufen) + **offene Häuser der Hauptinsel, Stadt und Fellretter-Bucht** (`js/einrichten.js`: `BI.EINRICHTEN`, Möbel erscheinen erst in der Nähe).
- **67 Türen**, darunter 9 Schlösser und Burgen, Türme, Schiffe, Aufzüge in den Hochhäusern. Die Türnummer steht im Spielstand (`save.innen`): **neue Türen immer am Ende von `BI.registerDoors` anhängen.** `tor: 'gold|eis|fels|licht'` baut ein großes Portal, `y` eine Tür in der Höhe.
- **Funkelsterne** (`save.innen.f`), **Stationen** (`save.innen.p`), **gemeisterte Gebäude** (`save.innen.m`); Sticker Mitmach-Meister und Schlossherr.
- **Passend zur Welt** (`THEME`/`FUN` in `js/innen.js`): Jedes Haus hat einen Bewohner aus seiner Welt (Wirtin Grete im Gasthaus, Schwammi im Ananas-Haus, Lyra im Mondhaus …), Bücher mit Tipps zur eigenen Insel und ein Mitmach-Ding (beim ersten Mal +1 ⭐, oft mit kleinem Geschenk): Saftfass, Klarinette, Glitzersporen, Glocke, Funkgerät, Wunderlampe, Koffer …
- **Gut begehbar:** größere Räume, Puppenstuben-Blick von schräg oben (Kamera wird drinnen nicht an die Wand gezogen), goldene Türmatte; wer bis an die Tür läuft, geht hinaus.
- Massive Gebäude aller Welten (Rätsel-Insel, Schlüsselreich, Märchenland, Schwammi-Bucht, Badestrand, Zotik, Bauland, Park, Dampfer) haben eine **goldene Türmatte** (`BI.registerDoors`, Tür wird automatisch an der Gebäudekante gefunden). Stadt, Fellretter-Bucht & Co. waren schon hohl/begehbar.
- „Betreten“ → eigener kleiner **Innenraum** (Puppenstube, weit draußen bei x≥3000, erst beim ersten Betreten gebaut). Je nach Gebäude: Bett, Tisch (Snack ⭐), Bücherregal (Tipps), **Schatztruhe** (einmal pro Haus, ⭐ + Futter), Bewohner zum Reden, Laden (einkaufen), Schmiede (hämmern), Fernrohr, Kristallkugel, Kamin, Thron, Pokal …
- Die **Uralte Höhle** der Rätsel-Insel ist ein Höhlenraum mit Abstieg ins Mini-Spiel. Das Block-Rätsel hat jetzt eine leuchtende Zielplatte mit Lichtstrahl und Schild.
- Sticker: Türöffner (5), Dorfentdecker (20), Weltenbummler (40), Truhenfinder (10). Aufgabenliste „🚪 Gebäude erkunden“. Test: `node bunte-insel/tests/innen.mjs`.

### 📺 Fernseher-Modus: einfacher & stabiler
- Knopf heißt jetzt **„Spiel am Fernseher öffnen“**. Am Handy öffnet er direkt den **Controller** (merkt sich den letzten Code); am Computer/Fernseher zeigt er Code + QR.
- Der Fernseher behält seinen **Code** (gleiches Gerät = gleicher Code); das Handy verbindet sich beim nächsten Mal von allein.
- Controller: stille **Auto-Wiederholung** (bis 5×), verlässlicher Kanal, „Hallo“ wird wiederholt, bis der Fernseher antwortet → klappt auch beim ersten Mal. Test: `tests/tvhandy.mjs`.

### 🎮 Vierter Knopf (X) in der Button-Steuerung
- Zu Fuß gibt es eine feste Liste möglicher Aktionen (Auto, Laden, Schießstand, Schatz, Zimmer, Orte/Türen …). **A = 1. Aktion, X = 2. Aktion** – Beschriftung und Ausführung kommen aus derselben Liste, nichts reagiert mehr „doppelt“ oder passt nicht zur Beschriftung.
- Ohne zweite Aktion ist X „👊 Hauen“ (Baum hauen) und am Handy immer sichtbar. Test: `tests/buttons.mjs`.

### 📖 Story-Modus & sichtbare Haustüren
- **Haustüren** sind jetzt echte Türen an der Hauswand (Rahmen, farbige Tür, Knauf, Laternen, Stufe) plus goldene Türmatte.
- **Zwei Spielmodi, ein Spielstand:** 🌍 *Freie Welt* (alles offen, wie bisher) und 📖 *Story* (`js/storymode.js`). Wechsel jederzeit im Pause-Menü, im ⚙️-Menü oder per Aufgabenliste; Modus wird gespeichert (`save.mode`). Sterne, Sticker, Aufgaben und Inselreise zählen in beiden Modi – schon Geschafftes öffnet im Story-Modus sofort Welten.
- **Story:** Start zuhause (beim ersten Mal), Rosi erklärt den Weg. Alle 15 Inseln liegen hinter einer gelben Absperrung mit Schild („🔒 … noch Kapitel X / Y Sticker“), die Welt schiebt Spieler und Fahrzeuge hinaus (`W.lock`). Freischalten: Stadt, Fellretter-Bucht, Regenbogen, Dampfer, Drachen, Freizeitpark über die Inselreise-Kapitel 2–7; danach über Sticker (Fußball 15 … Atlantis 76). Aufgabenliste „🗺️ Welten freischalten“. Test: `tests/story.mjs`.

### 📺 TV-Modus: zuverlässige Verbindung (Link, Code, QR, Reconnect)
- „Spiel am Fernseher öffnen“ zeigt **sofort** das Panel: großer **Link** zum Controller, **Code**, QR und eine **Statuszeile** (🟡 verbinde / 🟢 bereit / 🔴 Fehler + „Nochmal verbinden“). Ein zweiter Klick öffnet das Panel wieder (vorher passierte dann nichts); Verbindungsaufbau hat Zeitgrenzen und Wiederholungen.
- Am **Handy/Tablet** (Erkennung per Gerät/Touch) öffnet der Knopf direkt den **Controller**, dort wird der Code eingegeben (letzter Code wird gemerkt, QR-Scan füllt ihn aus).
- **Reconnect:** Controller hat eine feste Kennung; Herzschlag (Ping alle 2,5 s) erkennt auch stille Abbrüche. Bei Verbindungsverlust verbindet das Handy automatisch neu und bekommt seinen Platz zurück (der Fernseher hält ihn 30 s frei); Fernseher verbindet sich bei Verlust zum Vermittler neu. Tests: `tests/tv.mjs`, `tests/tvhandy.mjs` (mit Fake-PeerJS – echtes WebRTC ist nur im Netz prüfbar).

### 🎮 Controller direkt am Fernseher/Computer/Tablet (`js/gamepad.js`)
- Xbox-, PlayStation-, Switch- und andere Pads werden per Gamepad-API **automatisch erkannt** (Hinweis im Spiel, Belegung im Pause-Menü). Standard-Pads sind sofort eingerichtet; **unbekannte Pads** bekommen einen kurzen Assistenten („Drücke A, B, X, Y, Start“), die Belegung wird pro Pad gespeichert.
- Spiel: linker Stick laufen/fahren · rechter Stick Kamera · A Aktion · B Springen/Turbo · X Hauen/zweite Aktion · Y Hallo/Hupe · RT/LT Gas/Bremse · Start Pause · Select/↓ Aufgaben · Steuerkreuz ↑ Wohin, ← Spaß, → Tasche · LB Kamera.
- Menüs: Steuerkreuz/Stick bewegt eine gut sichtbare Markierung, A drückt, B zurück (Titel, Pause, Läden, Fenster, TV-Panel). Mini-Spiele: Stick/Steuerkreuz = Pfeiltasten, A = Leertaste. Test: `tests/gamepad.mjs` (simuliertes Pad).

### 📖 Story-Modus ausgebaut, ⌨️ Tastenbelegung, 📱 Handy-Controller-Eintrag
- **Hauptmenü:** statt „Spielen“ jetzt **🌍 Freie Welt** und **📖 Story-Modus** (zeigt „Weiter · n Welten offen“). Gleicher Spielstand; Moduswechsel jederzeit (Pause, ⚙️). Neu im Menü: **📺 Spiel am Fernseher öffnen** (Link + Code) und **📱 Handy-Controller öffnen** (ruft `controller.html` mit dem gemerkten Code auf).
- **Story – Welten:** jede Welt hat 3 klare Sticker-Aufgaben (`BI.STORY_ISLES`). Gesperrt = **Glaswand mit vielen Schlössern** rund um die Insel + großes Schild mit den Aufgaben (✅/⬜). **„Wohin?“**: gesperrte Orte mit 🔒 und fehlenden Aufgaben, kein Weg/Hinzaubern. Nur Story-Modus.
- **Quest-Log (📋)** im Story-Modus: Abschnitt „🗺️ Story: Welten freischalten“ (Fortschrittsbalken gesamt und je Welt, genaue Aufgaben) und „📖 Hauptquest: Die Inselreise“ mit Fortschrittsbalken.
- **Tasten frei belegen (`js/keys.js`):** Pause-Menü → „⌨️ Tasten & Controller belegen“: Taste anklicken, neue Taste drücken; belegte Tasten werden getauscht; „↺ Standard“; gespeichert. Dort auch „🎮 Controller neu einrichten“. Tests: `tests/story.mjs`, `tests/keys.mjs`.

### 📚 Handbuch, Lösungsbuch, 🔑 Codes, 🐞 Fehler melden (neu)
- **Handbuch & Lösungsbuch im Spiel:** ⚙️ → „📚 Handbuch & Lösungen“ (auch Pause-Menü und Hauptmenü): scrollbares Buch im Buch-Design, Inhaltsverzeichnis, Suche, zwei Reiter. Text in `js/buch-data.js`; Tasten, Welten, Sticker (alle mit Aufgabe), Aufgabenlisten und Codes erzeugt `js/buch.js` automatisch. Dasselbe als Markdown: [`docs/HANDBUCH.md`](docs/HANDBUCH.md), [`docs/LOESUNGSBUCH.md`](docs/LOESUNGSBUCH.md), [`docs/CHEATS.md`](docs/CHEATS.md) (neu erzeugen: `node bunte-insel/tools/gen-docs.mjs`; `tests/buch.mjs` prüft, dass sie aktuell sind).
- **Geheimcodes** (⚙️ → „🔑 Code eingeben“, `js/cheats.js`): `UNENDLICHSTERNE`, `ALLESFREI` (alle Sticker, Inselreise, Welten, Gegenstände – auch künftige Welten), `STERNENREGEN`, Specials wie `FLIEGEN`, `MONDSPRUNG`, `RAKETENSCHUH`, `RIESE`, `ZWERG`, `REGENBOGENSPUR`, `UNSTERBLICH`, `HELDENKRAFT`, `TAGESGESCHENK`, `ZUHAUSE`, `ALLESAUS`. Volle Liste: `docs/CHEATS.md`.
- **Fehler melden** (⚙️/Pause/Hauptmenü, `js/bugreport.js`): Beschreibung + automatisch Version, Modus, Welt, Position, Gerät und letzte Fehler; „Per Mail senden“ an **ricorewioriginal@gmail.com** (Mailprogramm öffnet sich, nichts wird automatisch verschickt) oder „Kopieren“.
- **Story-Modus wächst mit:** neue Welten werden automatisch gesperrt und bekommen 3 Aufgaben; `BI.addStoryIsland(...)` zum Nachschärfen. **Regeln für neue Inhalte:** [`docs/NEUE-INHALTE.md`](docs/NEUE-INHALTE.md) und `CLAUDE.md`.

### 🐾 Begleiter & 📜 Inselgeschichten (neu)
- **Kapselmonster sind jetzt Begleiter** wie die anderen Tiere: Sobald am Kapsel-Schrein ein Ei gewählt ist, steht das Monster unter „Mein Held → 🐾 Haustier“ (mitnehmen oder zu Hause lassen; entwickelt sich weiter, kämpft im Wald mit). Neue freischaltbare Tiere: 🦊 Funki (Schlüsselreich), 🦝 Räubi (Schwammi-Bucht), 🦄 Sternenstaub (Karussell), 🐻 Brummi (Türöffner) – plus die bisherigen Maskottchen.
- **Rätsel-Insel behoben:** Die rissige Wand in Raum 2 war im Mauerwerk versteckt. Jetzt leuchtet an der Innenseite der Seitenwand eine Platte mit Rissen und dem Schild „💣 Rissige Wand“; der Hinweistext nennt den Ort.
- **Inselgeschichten** (`js/inselstory.js`): Rätsel-Insel, Schlüsselreich, Schwammi-Bucht, Märchenland, Freizeitpark und Bauland erzählen beim Betreten eine eigene Geschichte in Akten (Figur der Welt spricht, Ziele sind echte Aufgaben, Geschafftes zählt rückwirkend, Abschluss-Sticker + Sterne). Anzeige im Aufgaben-Chip und im 📋 „Inselgeschichten“; auch im Lösungsbuch. **Inzwischen haben alle 15 Welten eine Inselgeschichte** (Stadtinsel, Fellretter-Bucht, Regenbogeninsel, Dampfer-Hafen, Drachenhöhen, Fußball-Arena, Zotik & Lunaris, Radio-Insel, Atlantis kamen dazu; Ziele aus den Aufgabenlisten der Welten, Bewohner-Gesprächen und Einsätzen). `tests/inselstory2.mjs` spielt alle durch. Tests: `tests/inselstory.mjs`, `tests/pets.mjs`.


## Prisma-Archipel

Das Prisma-Archipel ergänzt die Inselreise um drei eigenständige Abenteuerbereiche: den Ki-Garten, die Runen-Arena und den Datenhain. Jede Zone bietet ein dauerhaft gespeichertes Drei-Schritt-Rätsel mit Hinweis-Tafel, Story-Ziel und Sammelalbum-Sticker. Zwei Bewohner sprechen Deutsch und Englisch. Drei neue Fahrzeuge – Ki-Blitz-Roadster, Runen-Duell-Coupé und Datenhain-Buggy – stehen auf der Insel bereit und nutzen das vorhandene Fahrzeugsystem. Die Insel ist in Wegweiser, Story-Modus, Aufgabenbuch und Minikarte eingebunden.

Ausbau (jede Zone als eigene kleine Welt, Test: `tests/prisma.mjs`):
- **Ki-Garten:** Kampfkunst-Tempel mit Meister Wolkenbart, begehbarer Turnier-Ring mit **Ki-Welle** (drei Kristalle treffen), sieben orange **Sternkugeln** auf dem ganzen Archipel und ein Altar, an dem der **Lichtdrache** erscheint und einen Wunsch erfüllt. Die **goldene Flugwolke** fliegt wie das Schlüsselschwert-Mobil.
- **Runen-Arena:** **Duell-Stadion** mit Tribünen, Kartenfeldern und zwei Holo-Monstern. Am blauen Podest startet das Mini-Spiel **Runen-Duell** gegen Duellmeisterin Kaia (Element-Vorteil Feuer > Pflanze > Wasser > Feuer). Am **Kartenautomaten** sammelt man 12 Runenkarten, das **Rätselprisma** erzählt Kinderrätsel.
- **Datenhain:** leuchtendes Datengitter, Würfelbäume, das **Datentor** (alter Fernseher) und das **Partner-Ei**. Daraus schlüpft Bitti, das mit Datenwürfeln zu Byton (4) und Gigaflux (10) wächst und dir auf dem Archipel folgt.
- Fünf neue Sticker, drei neue Akte der Inselgeschichte. Spielstand-Felder unter `save.prisma` wurden nur ergänzt.

## Kamera & Pride-Parade (Feinschliff)
- Die Nahebene der Kamera passt sich dem Abstand an. Vorher blieb sie nach einer Fahrzeugfahrt groß und schnitt Kopf und Haare der Figur an (Figur wirkte durchsichtig).
- Die Kamera-Hinderniserkennung behandelt Meer und Uferkante nicht mehr als Wand. Vorher sprang die Kamera beim Fliegen oder Bootfahren über Wasser bis ins Fahrzeugmodell.
- In der Ego-Sicht werden Fahrzeugmodelle ausgeblendet, in denen die Kamera sonst stecken würde.
- Die Paradewagen der Pride-Parade sind begehbar: den Anhänger kann man hochlaufen, per Knopf „🌈 Auf den Paradewagen“ springt man auf und fährt tanzend mit. Test: `tests/kamera.mjs`.

## 🚗 Echte Fahrzeuge & 📻 Autoradio

- **Echte 3D-Fahrzeuge** (`js/autos.js`, `models/autos/*.glb`, zusammen ≈ 1,7 MB, je Typ erst beim ersten Auftauchen geladen): Auto, Taxi, Polizei,
  Krankenwagen, Bus, Eiswagen, Feuerwehr, Traktor, Motorrad, Hubschrauber, Limousine, Aufsitzmäher, Tretroller und Segelboot sind kindgerechte Comic-Modelle von Sketchfab (CC BY 4.0, Namen in
  `models/autos/LIZENZ.md`). Gleiche Länge und Kollision wie bisher, Räder drehen und lenken, Rotor dreht, Autos in Wunschfarbe werden umgefärbt.
  Ohne Netz oder mit `?autos=0` bleiben die Code-Formen. Neu bauen: `bunte-insel-src/build-autos.mjs` (Sketchfab-Schlüssel nur als Umgebungsvariable).
- **Autoradio** (`js/autoradio.js`): in jedem Fahrzeug die 13 echten Sender der Funkwelle live (laut.fm). Knopf „📻 Radio“, Taste T, Controller ◀/▶;
  Senderrad mit Logos, „Jetzt läuft“ mit Titel, der Sender bleibt gemerkt (`save.carRadio`), beim Aussteigen aus. Dazu Fahrzeugname beim Einsteigen
  und das große „AUFTRAG GESCHAFFT!“-Banner nach jedem Fahrzeug-Auftrag. Tests: `tests/autos.mjs`, `tests/autoradio.mjs`.
- **Farb-Waschanlage** (`js/waschanlage.js`, im Wohin?-Menü „🫧 Farb-Waschanlage“): an der äußeren Ringstraße langsam hineinfahren → Bürsten, Schaum,
  das Fahrzeug kommt in der nächsten von 10 Farben heraus („FRISCH LACKIERT!“, erste Wäsche +2 ⭐, `save.wasch`). Test: `tests/waschanlage.mjs`.
