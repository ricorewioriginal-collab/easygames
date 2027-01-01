# AERU – Die Sterneninseln

3D-Drachen-Plattformer für Browser, Handy, TV und Controller (three.js r160, ES-Module, kein Build, offline lauffähig). Start: `index.html`, ein Gebiet direkt: `index.html?level=<id>`.

Morbel der Graumacher hat alle Drachen in Kristall verwandelt, seine Krümeldiebe stehlen die Eier. Aeru, der kleinste Drache, befreit sie mit dem Glühwürmchen Funkel.

## Inhalt

- **7 Reiche, 42 Gebiete** (`js/levels.js` Grunddaten, `js/welten.js` Ausbau und neue Level, `js/reich4.js` Menschenreich, `js/reich5.js` Tiefenblau unter Wasser, `js/reich6.js` Uhrwerkstadt mit Zeitschleife, `js/reich7.js` Leeres Blatt mit Sternenstift, `js/aufgaben.js` Bewohner-Aufgaben): je Reich eine Heimatwelt mit Portalen, drei Abenteuer, eine Flugprüfung, ein Boss.
- **Abseits der Hauptwege**: Sternenpokal (Turnier mit eigener Regel je Reich), Nadims Bilderbuch (84 Seiten), Sternenlauf mit Medaillen, 31 Gefährtenkapitel (`js/abenteuer.js`, `js/hefte.js`, `js/kapitel2.js`).
  Sonnwiesen (Sonnhof, Mühlenhang, Glimmerschlucht, Abendflug, Brams), Bernsteinhain (Eichenrast, Pilzmoor, Wurzelfeste, Glühwürmchenflug, Knollenkönigin), Wolkenzinnen (Zinnenhof, Frostgipfel, Sternwarte, Sturmflug, Morbel).
- **Bewegung** (`js/hero.js`): Laufen, Sprung (halten = höher), Gleiten, Schweben, Ansturm, Superansturm (Pfeilstreifen), Kopfstoß, Feueratem, freier Flug.
- **Sammeln** (`js/ents.js`): Edelsteine 1/2/5/10/25, Kristalldrachen (Kontrollpunkte mit Tipps), Eierdiebe, Körbe/Krüge/Truhen/Eisentruhen, Eisentore, Aufwinde, Pilzhüte, Lichtfalter für Funkel (Lebensanzeige Gold/Blau/Grün).
- **Gegner**: 17 Arten mit klarer Regel – gepanzert = rammen, groß = anfeuern.
- **Bosse** (`js/boss.js`), **Flugprüfungen** (`js/flight.js`), **Szenen** (`js/cine.js`: Eröffnung, Drachenbefreiung, Ende).
- **Ein Bedienkonzept** (`js/input.js`): dieselben Aktionen für Tastatur/Maus, Touch, Controller und TV-Fernbedienung; Menüs ebenso.

## Werkzeuge

- Figuren: `python3 tools/aeru/drachen.py [namen]` (SDF-Figuren-Baukasten aus Aetherion) → `assets/mon/*.bin`
- Klänge: `python3 tools/aeru/klaenge.py` → `assets/sfx/`
- Musik: `VSCO=/pfad/vsco-2-ce python3 tools/aeru/lieder.py [stück]` → `assets/music/` und `laenge.json`
- Anleitung: `python3 tools/aeru/anleitung.py` → `guides/aeru.json`

## Tests

`NODE_PATH=$(npm root -g) node aeru/tests/play.cjs` – Playwright (SwiftShader): Start, Laufen, Sprung, Gleiten, Ansturm, Feuer, Sammeln, Drache, alle 18 Gebiete, alle Bosse bis zum Abspann, Flugprüfung, keine Laufzeitfehler.
Figurenansicht: `aeru/tests/view.html?id=aeru,funkel`.

Herkunft aller Dateien: [LIZENZEN.md](LIZENZEN.md). Stand und offene Punkte: [PROGRESS.md](PROGRESS.md).
