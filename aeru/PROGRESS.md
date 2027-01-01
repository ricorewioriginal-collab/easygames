# AERU – Stand (ehrlich)

**Neubau Dezember 2026** – das frühere AERU (Geschichte mit sechs Inseln, r128) wurde vollständig ersetzt.

## Fertig und automatisch geprüft (`tests/play.cjs`)
- Alle 15 Gebiete laden ohne Fehler, Startpunkt auf festem Boden.
- Laufen, Springen, Gleiten, Landen, Ansturm, Feuer, Edelstein sammeln, Drachen befreien (inkl. Szene).
- Alle drei Bosse lassen sich besiegen; Reich 2 und 3 werden freigeschaltet, nach Morbel kommt der Abspann.
- Flugprüfung: alle Ziele → Belohnungsdrache.

## Geprüft per Bildschirmfoto (SwiftShader)
- Titelbild, Sonnhof, Mühlenhang, Glimmerschlucht, Abendflug, Brams, Pilzmoor, Wurzelfeste, Zinnenhof, Frostgipfel, Sternwarte, Morbel.

## Januar 2027: Welt und Leben
- Bergring neu: grüne Vorhügel, darüber Felsstufen mit Simsen und gezackten Gipfeln statt glatter Wand; Fels mit Gesteinsschichten, Moos und zweiter Musterebene (weniger Kachelwiederholung). Wald auf den Simsen.
- Fernkulisse (`js/leben.js`): drei Lagen ferner Bergketten mit Luftperspektive, schwebende Inseln mit Bäumen und Wasserfällen.
- Leben: Vogelschwärme, Blütenfalter (fliehen vor Aeru), springende Fische mit Spritzern in Wasserwelten.
- Edelsteine klingen bei schneller Folge stufenweise höher.
- Je Heimatwelt/Level 5 Wollis und 4 Gegner mehr (nur angehängt, alte Spielstände bleiben gültig).
- Geheimsimse: in allen 9 Heimatwelten/Leveln ein versteckter Felssims (Knoten `geheim`), per Gleitflug vom höchsten Punkt erreichbar (per Simulation geprüft), mit Edelsteinspur, Ring aus Blau-Steinen, Violett-Stein und Truhe. Einträge nur angehängt → alte Spielstände gültig.
- Ansturm bergab schneller (bis +22 %), bergauf etwas langsamer; Kamera schaut bei Ansturm und Gleiten weiter voraus und beim Gleiten etwas nach unten.

## Offen / nicht getestet
- Echte Geräte (Handy, TV, Controller) – nur im Headless-Browser geprüft.
- Spielbalance (Sprungweiten an jeder Stelle, Zeitlimits der Flüge, Boss-Schwierigkeit) ist nach Gefühl gesetzt, nicht von Hand durchgespielt.
- Keine Sprachaufnahmen: Dialoge nutzen die Sprachausgabe des Geräts bzw. der einbindenden Seite.
- Trailer (`promo/aeru-trailer-*.mp4`) fehlt noch.
