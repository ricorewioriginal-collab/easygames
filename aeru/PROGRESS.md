# AERU – Stand (ehrlich)

**Neubau Dezember 2026** – das frühere AERU (Geschichte mit sechs Inseln, r128) wurde vollständig ersetzt.

## Fertig und automatisch geprüft (`tests/play.cjs`)
- Alle 15 Gebiete laden ohne Fehler, Startpunkt auf festem Boden.
- Laufen, Springen, Gleiten, Landen, Ansturm, Feuer, Edelstein sammeln, Drachen befreien (inkl. Szene).
- Alle drei Bosse lassen sich besiegen; Reich 2 und 3 werden freigeschaltet, nach Morbel kommt der Abspann.
- Flugprüfung: alle Ziele → Belohnungsdrache.

## Geprüft per Bildschirmfoto (SwiftShader)
- Titelbild, Sonnhof, Mühlenhang, Glimmerschlucht, Abendflug, Brams, Pilzmoor, Wurzelfeste, Zinnenhof, Frostgipfel, Sternwarte, Morbel.

## Offen / nicht getestet
- Echte Geräte (Handy, TV, Controller) – nur im Headless-Browser geprüft.
- Spielbalance (Sprungweiten an jeder Stelle, Zeitlimits der Flüge, Boss-Schwierigkeit) ist nach Gefühl gesetzt, nicht von Hand durchgespielt.
- Keine Sprachaufnahmen: Dialoge nutzen die Sprachausgabe des Geräts bzw. der einbindenden Seite.
- Trailer (`promo/aeru-trailer-*.mp4`) fehlt noch.
