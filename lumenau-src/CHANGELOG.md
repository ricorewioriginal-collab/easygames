# Changelog

## 1.0.0 – 2026-12-30

Neubau: aus RicoVille wird **Lumenau – Stadt am Licht**. Alte Städte werden beim ersten Start übernommen (`SaveManager.adoptLegacy`), die alte Adresse `ricoville/` leitet weiter.

- Neue Grafik: perspektivische Kamera, physikalisch basierte Materialien mit im Shader berechneten Oberflächen, neue Modelle für alle Gebäude, Himmel, Meer mit Brandung, Leuchtturm, Umgebungsverdeckung, Leuchten, Tiefenunschärfe. Stufenweise Anpassung an die Leistung des Geräts.
- Geschichte in 8 Kapiteln, 17 Filmszenen mit eigenen 3D-Figuren, Entscheidungen, Kino zum Wiederansehen.
- Online in Echtzeit über `cloud/fire-peer.js`: Besuch per Link/Code, Helfen, Waren/Fundstücke/Deko schenken, Mitarbeiten, Filialen, Chat mit Filter, Emotes, Lichterjagd.
- Neu im Spiel: Lichtrausch-Kette, Schwarzes Brett, 16 Sammlungen, Meistersterne, Leuchtturm-Projekt, 12 Stadtmomente, Tagesbonus, Personal, Ruf, Tiere und Käserei, 27 Erfolge.
- Neue Oberfläche: ein Befehlsmenü für Handy, PC, TV und Controller, Zielkreuz für Tastatur und Fernbedienung.

## 0.4.0 – 2026-10-17

- Saison-Events: Je Jahreszeit eine Kette aus drei Aufgaben (ab Level 3, nicht im Kreativmodus). Belohnung ist eine Event-Deko, die dauerhaft freigeschaltet bleibt: Maibaum (Frühling), Sommerkarussell (Sommer), Laternenbogen (Herbst), Eisbahn (Winter). Der Fortschritt beginnt mit jeder neuen Jahreszeit von vorn.
- Knopf „🧺 Alles“ unten links sammelt alle fertigen Mieten, Ernten, Kassen und Lieferungen auf einmal ein (im Energie-Modus, bis die Energie leer ist).
- Animationen: Windräder und Windmühle drehen sich, das Riesenrad läuft, Brunnen sprudeln, Karussell und Maibaum drehen sich, Fabriken rauchen während der Produktion (Rauch nicht auf Grafik „Niedrig“).

## 0.3.0 – 2026-10-17

- Jahreszeiten nach Kalender: Frühling mit Blüten, Herbstlaub, Schnee im Winter (Boden, Umland, Wald). Nur Optik, ändert keine Regeln.
- Wetter: zeitweise Regen oder Schneefall, Himmel und Licht passen sich an. Auf Grafik „Niedrig“ ohne Teilchen. Schalter „Wetter & Jahreszeiten“ in den Einstellungen.
- Tag und Nacht: längerer Tag mit Abendrot, dunklere Nacht; Fenster, Laternen, Festtagsbaum und Ladesäulen leuchten. Für neue Spieler standardmäßig an.
- Baumenü zeigt für jedes Gebäude ein aus dem 3D-Modell gerendertes Vorschaubild (nur sichtbare Karten, zwischengespeichert).
- Vier moderne Deko-Objekte: E-Ladesäule, E-Roller-Station, Windrad, Solarfeld.
- Konfetti bei Levelaufstieg und Erfolgen (aus bei „Animationen“ aus oder reduzierter Bewegung). Leisten im Glas-Look, Karten mit sanfter Hover-Bewegung.

## 0.2.1 – 2026-10-16

- Rangliste „Höchstes Level“ und „Meiste Einwohner“ (easygames-Ranglisten, nur mit Freigabe). Knopf 🏆 im Menü und im Profil öffnet die zentrale easygames-Ranglisten-Seite (`ranglisten.html`) eingebettet, mit Lumenau vorgewählt.
- Einladungslink zeigt in den Apps auf die öffentliche Seite.

## 0.2.0 – 2026-10-16

- Nachbarn ohne Server (Firebase Spark): eigene Stadt wird als Kurzansicht veröffentlicht, Nachbarn finden und per Link einladen, Städte besuchen, je Nachbar und Tag 5× helfen und ein Geschenk schicken, Post mit „Alles annehmen".
- Firestore-Regeln für Lumenau in `cloud/firestore.rules` mit Emulator-Tests (`firebase/`).

## 0.1.0 – 2026-10-16

Erste spielbare Fassung.

- 3D-Iso-Stadt (48×48 Felder, 36 Gebiete), Kamera ziehen, zoomen, drehen; Tag und Nacht, Wasser, Wolken, Vögel, Autos und Fußgänger auf dem Straßennetz, Zug, Schiff, Flugzeug.
- Bauen, Versetzen, Drehen, Abreißen; Straßen malen mit Rückgängig; Baustellen mit Material.
- Wirtschaft: Einwohner und Einwohnergrenze, Miete, Zufriedenheit, Ausstrahlung von Deko, Felder, 15 Rezepte in 12 Produktionsgebäuden, Läden mit Warenvorrat, Lager, Markt für Baumaterial, Aufträge per Bahn, Schiff, Flugzeug.
- 84 Aufgaben mit sechs Figuren, Tages- und Wochenziele, 18 Erfolge, Level mit Freischaltungen, Gebietserweiterung.
- Modi: Nostalgisch (Energie), Entspannt (keine Energie, halbe Zeiten), Kreativ (frei, eigener Speicherplatz).
- Spielstand lokal mit Prüfsumme, Sicherung, Versionierung/Migration, Schutz vor zwei offenen Tabs; optional Google-Speicher über das easygames-Cloud-Skript.
- PWA mit eigenem Service Worker und Update-Hinweis.
