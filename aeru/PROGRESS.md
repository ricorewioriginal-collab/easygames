# AERU – Stand (ehrlich)

**Neubau Dezember 2026** – das frühere AERU (Geschichte mit sechs Inseln, r128) wurde vollständig ersetzt.

## Fertig und automatisch geprüft (`tests/play.cjs [level] [start|level|boss|aufgaben|menue]`, Teile laufen gleichzeitig)
- Alle 18 Gebiete laden ohne Fehler, Startpunkt auf festem Boden.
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

## Januar 2027: große Welten, neue Bauten, Aufgaben
- **Welten** (`js/welten.js`): 9 Heimatwelten/Level auf 400 × 400 m vergrößert, je 5–7 neue Bezirke (Dorf, Hof, Garten, Burg, Riesenbaum, Leuchtturm, Ruine, Arena, Sternwarte, Hafen) mit Rundwegen; 3 neue Level Perlhafen, Wipfeldorf, Himmelsgärten. Alte Einträge bleiben an ihrem Platz, neue sind angehängt → Spielstände `aeru-save-v4` gültig.
- **Bauten** (`js/bau.js`): Fachwerkhäuser mit geschwungenen Schindeldächern, Burgen, Mühlen, Steinbrücken, Springbrunnen, Baumhäuser mit Wendeltreppe usw., ein Netz je Oberfläche und 64-m-Kachel. Dächer sind begehbar geformt (`da: sattel|kegel|kuppel`).
- **Natur** (`js/natur.js`): Bäume und Büsche erzeugt, Wiese mit Halmen und Blumen rund um die Kamera; Boden gemalt (Steinplatten, Felsschichten, Blumenflecken). `assets/nature.glb` entfällt.
- **Aufgaben** (`js/aufgaben.js`): Bewohner mit Sammeln, Feuerschalen, Ringflug (Flügelkraft: Sprung im Gleiten steigt) und Gegnern; Lohn ist ein Drachenei `q<i>` in `pr.e`. `play.cjs … aufgaben` spielt alle durch.
- Erreichbarkeit aller Orte, Drachen, Bewohner und Sammelstücke rechnerisch geprüft (Laufen, Springen, Gleiten, Pilze, Aufwind); Ringflüge mit echter Steuerung geflogen, 16–24 s Reserve.

## Januar 2027: Nadim und neue Optik
- **Nadim Al-Najm** (`js/gefaehrten.js`, Modell `tools/aeru/drachen.py nadim`): Begleiter von Anfang an und spielbar (`S.fig`, `Hero.figur()`), eigene Bewegungen (`Hero.poseN`), Gleiter, Sternenstift. Seine drei Aufgaben starten an Staffeleien (`erfinder: 1`).
- **Optik**: Kamera näher und tiefer, violettes Umgebungslicht, sattere Farben, Quellwolken, gestapelte Felsen, Gras über Klippenkanten, Efeu, Goldschmuck, Bordsteine an Wegen.

## Januar 2027: Flug, Gefährten, Rundenkampf, Verwandlungen
- **Flug und Himmel** (`js/himmel.js`): Flugkraft mit Flügelschlägen, Sturzflug, Rolle, Feuerball, Riesenkristalle mit Bonusjagd, Himmelsinsel mit Statue, Drachenballon (in allen 12 Gebieten automatisch gefahren).
- **Tasche** (`js/tasche.js`): Stufen, Beutel, Items, Ausrüstung, sieben Zauber, Fähigkeiten, Laden (Safra), Zauberschule (Ulara), Truhen `tr0..4` mit Wächtern, Kommandomenü.
- **Gefährten** (`js/freunde.js`): Mira, Borka, Sirrah (je 4 Kapitel), Nadim (3 Kapitel), Herzsterne in den Gebieten.
- **Rundenkampf** (`js/kampf.js`): Zugleiste, Taktring, Schwächen und Haltung, Farbenfeuer. Kampfart umstellbar.
- **Verwandlungen** (`js/wandel.js`): fünf Formen mit Meisterkunst, große Effekte je Element (Kristalle, Felsen, Kometen, Wirbel), im Rundenkampf und in der Welt.
- Tests: `play.cjs sonnhof rollenspiel|kapitel-nadim|kapitel-mira|kapitel-borka|kapitel-sirrah`.
- Plan für das vollständige Spiel mit sieben Reichen und rotem Faden: `WELTPLAN.md`. Spielbar sind bisher fünf Reiche.

## Januar 2027: Reich 4, das Menschenreich
- Daten, Stimmungen, Bezirke und Szenen in `js/reich4.js`; Bauten (Lehmhäuser mit Dächern, Kuppeln, Windtürme, Zelte, Palast, Stadttor, Lampenketten) in `js/medina.js`, gesteuert über `THEMES.*.medina`.
- **Sandsegler** (`js/segler.js`, `L.segler`), **Lichträtsel** (`js/spiegel.js`, `L.raetsel`: Reihenfolge der Liste = Lösung), **Teppichflug** (`L.teppich`), Boss **Namenhändler** (Trugbilder, `boss.js`).
- `L.menschen`: graue Bewohner mit Fragezeichen statt Kristalldrachen, Namensschilder statt Eier. Stadtname `NURIMA` füllt sich über dem Tor.
- Figuren: `mensch()` in `tools/aeru/drachen.py`. Musik: `oase`, `duenen`, `gassen`.
- Nach Morbel geht es mit Wimbel weiter, auch bei alten Spielständen.
- Tests: `play.cjs oasenstadt reich4-stadt|reich4-segler|reich4-licht|reich4-boss`.

## Januar 2027: Reich 5, Tiefenblau
- Daten, Stimmungen, Zeugen, Urteil und Szenen in `js/reich5.js`; Bauten und Pflanzen (Korallen, Tang, Muschelhäuser, Wracks, Schlote, Seetempel) in `js/riff.js`, gesteuert über `THEMES.*.meer` (1 Riff, 2 Tiefe).
- **Tauchen** (`js/tauchen.js`, `L.tauch`): freies Schwimmen, Torpedo, Luftglocken (`L.glocken`), Strömungen (`L.stroemung`), Ebbe und Flut (`L.tideglocken`, `L.schalen`), **Rochenritt** (`L.manta`), Boss **Undara** (strandet bei Ebbe).
- `L.zeugen`: Aussagen zweier Völker statt Kristalldrachen, `S.wahl5` = Urteil (riff, tief, beide) mit drei Enden.
- `World.raus()`: Wer von oben in einen festen Körper fällt, gleitet seitlich heraus (gilt in allen Reichen).
- Figuren: `tools/aeru/meer.py`. Musik: `riff`, `graben`, `gezeiten`.
- Tests: `play.cjs gezeitenstadt reich5-tauchen|reich5-gezeiten|reich5-boss [riff|tief|beide]|reich5-ziele [Gebiet]`. `reich5-ziele` schwimmt alle Zeugen, Aufgaben, Portale und Truhen mit echter Steuerung ab.

## Januar 2027: Reich 6, Uhrwerkstadt
- Daten, Stimmungen, Zeitschleife, Gespräche und Szenen in `js/reich6.js`; Bauten (Kupferhäuser, Uhrtürme, Kessel, Sanduhren, Häuserzeilen `strassen()`) in `js/zahnstadt.js`, gesteuert über `THEMES.*.uhrwerk`.
- **Sternenuhr** (`js/uhr.js`, `L.uhr`): Zeit anhalten mit dem Funkel-Knopf; Maschinen `rad`, `lift`, `bahn`, `pendel`, `presse`, `dampf`, `zeiger`; `schloss` (Zeigerschlösser `zs<i>`), `rueck` (Brücken), `termine` (Missgeschicke `te<i>`).
- **Zeitschleife** `schlag()`: `S.tag6` 0 bis 3 (nach 4, 8, 12 Bürgern), ändert Himmel, Gespräche und Tore (`OFFEN`). `L.zappel`: Bürger nur bei angehaltener Zeit erreichbar.
- Boss **Pendulin** (nur bei angehaltener Zeit verwundbar), Flug **Eilpost** (`L.post`, Briefe statt Wolkenschafe).
- Figuren: `tools/aeru/uhrwerk.py`. Musik: `uhrwerk`, `daecher`, `archiv`.
- Tests: `play.cjs uhrwerkstadt reich6-ziele [Gebiet]|reich6-zeit|reich6-schleife|reich6-boss`. `reich6-ziele` flutet den begehbaren Boden und prüft jedes Ziel.

## Offen / nicht getestet
- Stärke der Gegner im Rundenkampf ist nur vom Automaten durchgespielt, nicht von Menschen.
- Einzelne Edelsteine auf Baumkronen (Wipfeldorf, Sternwarte, Himmelsgärten) sind laut Wegprüfung nur sehr schwer erreichbar; der freie Flug im nächsten Schritt löst das.
- Echte Geräte (Handy, TV, Controller) – nur im Headless-Browser geprüft.
- Spielbalance (Sprungweiten an jeder Stelle, Zeitlimits der Flüge, Boss-Schwierigkeit) ist nach Gefühl gesetzt, nicht von Hand durchgespielt.
- Keine Sprachaufnahmen: Dialoge nutzen die Sprachausgabe des Geräts bzw. der einbindenden Seite.
- Trailer (`promo/aeru-trailer-*.mp4`) fehlt noch.

## Januar 2027: Reich 7, Leeres Blatt
- Die Welt ist gezeichnet und wird bunt, wo Aeru malt. `js/skizze.js`: Farbkarte (256², Spielstand `pr.farbe` als 64²-Bits) und Bildfilter mit vier Zeichenarten (Bleistift, Tusche, Kreide, Faltpapier), ein Durchgang auf allen Grafikstufen. Nur aktiv in Gebieten mit `L.stift`.
- `js/stift.js`: Sternenstift auf dem Funkel-Knopf (Linie in der Luft, Tinte, Tintenfässer), nachzufahrende Skizzen (`L.stift.skizzen`, Kennung `sk<i>`), Ausmalstufen `fa25/50/75/100`, Halbfertige (`L.halb`).
- `js/blatt.js`: vier Baukästen, gesteuert über `THEMES.*.blatt`; `base.falt` in `world.js` faltet das Gelände zu großen Dreiecken.
- `js/reich7.js`: Gebiete, Gespräche, Szenen und das Ende der Geschichte. Boss `vergessen` in `js/boss.js`. Figuren: `tools/aeru/blatt.py`.
- Tests: `play.cjs weissland reich7-stift|reich7-ziele [Gebiet]|reich7-boss`.
- Nicht geprüft: Bildrate des Skizzenfilters auf echten Handys und Fernsehern.

## Ausbau nach Reich 7 (Januar 2027)
- `js/abenteuer.js`: Bilderbuch (Seiten `s0`–`s2` in `pr.x`), Sternenlauf (`pr.lauf`), Sternenpokal (`S.pok`), Wege der Kapitel (`such`, `folge`). Texte: `js/hefte.js` (84 Seiten, sieben Hefte, Zeichnungen per Canvas), `js/kapitel2.js` (16 Gefährtenkapitel, Reich 4 bis 7).
- Turnierregeln stecken in `js/kampf.js` (`o.regel`: wind, haut, hetz, namen, flut, uhr, leer); `o.hp` und `rest` tragen die Kraft in die nächste Runde.
- Tests: `play.cjs sonnhof abenteuer [Reich]`, `pokal <Reich>`, `kapitel-<figur>`.
- Spielzeit: aus Laufwegen und geschätzten Zeiten je Kampf und Aufgabe hochgerechnet, nicht mit Menschen gemessen.

## Januar 2027: Weltleben, Echtzeitduelle, Konsolenmenü
- **Karte** (`js/karte.js`): runde Mini-Map (Quests, Gegner, Schätze, Bewohner, Portale), große Quest-Karte mit Zielführung.
- **Mehr** (`js/mehr.js`): Bewohner und Gegner an leeren Orten, Klettertürme, Kraft-Tore, 91 Erfolge. **Rätsel** (`js/raetsel.js`): sieben Arten, eine je Reich.
- **Echtzeit ist Voreinstellung** (`S.kampf = 'echt'`, alte Stände werden einmal umgestellt, `S.echt1`): Duelle erscheinen in der Welt (`Kampf.arena`). Nur Kämpfe mit `regel` (Sternenpokal) bleiben rundenbasiert.
- **Ansprechen** (`G.sprich`, Aktion `reden`): Gespräche, Läden, Kapitel und Läufe beginnen nur per Knopf. `G.selbst = true` schaltet für Tests auf Nähe um.
- **Konsolenmenü** (`js/menu.js`, `G.kons`) und **Gruppe** (`js/gruppe.js`, `G.gruppe`): Werte, Stufen, Erfahrung, Gesichter (`assets/ui`, erzeugt mit `tools/aeru/gesichter.cjs`), Ausrüstung mit Vergleich. `profil()` ist die einzige Stelle, an der Werte gerechnet werden.
- Tests: `play.cjs sonnhof echt`, `play.cjs sonnhof mehr <Reich>`.


## Januar 2027: Minispiele (`js/spiele.js`)
- Level mit `kind: 'spiel'` (nicht in ORDER), Eingang über Schilder in `L.in`, Stand in `S.spiele[id] = { m, b }`. Skateboard: holzpark, beckenpark, zahnpark (Form als Funktion `PARK[id].form`, Energie bleibt auf der Rampe erhalten). Eishockey: eisspiegel, drei Mannschaften.
- Neue Haken für Welten: `L.form(x, z, h)`, `L.res`, `L.belag(x, z)`, Thema `boden` 2 Dielen, 3 Kacheln, 4 Platten.
- Test: `play.cjs holzpark|beckenpark|zahnpark|eisspiegel spiele`. Schwierigkeit nur mit einem Testspieler gemessen, nicht mit Menschen.

## Januar 2027: spielbare Tiere (`js/tiere.js`) und Tastenbeschriftung
- Ulara (eulenwald), Plitsch (glitzerbach), Gero (buddelgrube), Wimbel (wolkenwerft): je drei Aufträge, Stand wie bei den Minispielen in `S.spiele`. Grundlage `class Tier` (Laufen, Gegner, Herzen, Auftragsmenü).
- `G.tasten(o)` beschriftet die Touch-Knöpfe nach Figur (Aeru, Nadim) und Arena (`TASTEN` in spiele.js).
- Test: `play.cjs eulenwald|glitzerbach|buddelgrube|wolkenwerft tiere`, ein Testspieler löst alle Aufträge.

## Januar 2027: Chronik, die lange Hauptgeschichte (`js/chronik.js`, Texte `chronik1.js` bis `chronik4.js`)
- 34 Akte, 161 Schritte, je Reich eine eigene Geschichte. Schritt = Ruf (Figur oder Lichtpunkt, nur per Knopf), Gespräch, Aufgabe (`t_…`, 21 Arten), Abschluss. Stand in `S.chr = { i: { reich: schritt }, w: { entscheidungen } }`.
- `G.chronik.fehlt(reich)` hält das Bossportal zu, solange die Chronik offen ist (nicht bei schon besiegtem Boss, nicht bei `G.selbst`).
- Neue Schritte nur hinten an ein Reich anhängen, sonst verrutschen Spielstände. `ZWISCHEN` (chronik4.js) fügt Kapitel beim Laden ein.
- Nach drei Fehlschlägen ist ein Schritt überspringbar; Nachlesen im Konsolenmenü.
- Lösungsbuch entsteht aus den Daten: `tools/aeru/chronik.mjs` → `tools/aeru/anleitung.py`.
- Test: `play.cjs sonnhof chronik <reich> [von] [bis]` (Testspieler `tests/chronikbot.js`), in Stücken zu etwa sechs Schritten.

## Januar 2027: richtiges Fliegen
- `js/fliegen.js` (`G.flieg`): freier Flug in allen Heimatwelten und Leveln ohne `L.tauch`. Im Gleiten Springen halten (`h.fliegt`), Vorrat sind die Federn (`h.kraft`, 4 s je Feder). Rubinkreuze (Himmelsbahn, `pr.x 'hbahn'`) zählen nicht zu den Edelstein-Summen.
- `js/flugziele.js`: Kristallbögen, Truhen, Flieger, Riesenkristalle, je Reich eigene Farben und Piloten (`SKIN`), Plätze deterministisch aus `L.seed`. `js/flight.js`: sechs Zielsätze, Zeitrennen mit Medaillen (`pr.bz`).
- Test: `play.cjs sonnhof flug <gebiet> …` (Testflieger `tests/flugbot.js`), für Flugprüfungen und Welten.

## Januar 2027: Kampf angeglichen, Funkel neu
- `js/feind.js`: eine Rechnung für Stufe, Leben, Schwächen, Haltung und Schaden in Echtzeit und Rundenkampf. Leben folgt dem üblichen Schaden der Stufe, ein Kampf dauert auf Stufe 1 und 25 gleich viele Treffer (vorher in Runden 2 bis 8, in Echtzeit immer einer). Gegner sind höchstens zwei Stufen über der Gruppe (plus Zuschlag).
- Lebensanzeige über Gegnern in der Welt (Name, Stufe, Leben, Haltung, entdeckte Schwächen), Schadenszahlen, Taumeln und Zurückstoßen. Erfahrung je Gegner ist in beiden Kampfarten gleich; Gefährten helfen auch in Duellen.
- `E.schlag(e, pw, el, how, von, wer)` ist der einzige Weg, Gegnern in der Welt Schaden zu machen; `E.kill` besiegt sofort. Test: `play.cjs sonnhof angleich`.
- Funkel ist ein Glutkolibri (`funkel()` in `tools/aeru/drachen.py`), Spielkarte entsprechend neu.

## Januar 2027: Innenräume, Höhlen, Rätseldungeons
- `js/innen.js`: Räume liegen außerhalb der Welt und werden erst beim Betreten gebaut (`G.innen.betreten(T)`, `verlassen()`), Kollision über `Raum`. Je Heimatwelt Schenke, Gasthaus, Laden, zwei Häuser, Dungeon; je Gebiet Stube und Höhle. Texte und Namen in `js/innen-daten.js`, Möbel in `js/moebel.js`, goldene Schaustücke (Truhe, Laterne, Bombe, Sternenring, Juwelenbaum) in `js/kleinod.js`.
- `js/raetsel2.js`: 13 Rätsel. Jedes hat `text`, `tipp` (drei Stufen) und `loese()` für die Prüfung.
- Truhen öffnen per Aktion oder Rammen, Inhalt über `schatz()` in `js/tasche.js` (Speisen, Karten, Bücher, Ausrüstung).
- Gebäude-Baukästen melden Türen an die Türliste der Welt; neue Häuser dort eintragen. Türen mit ebenem Platz davor werden bevorzugt (`vor`).
- Lampen sind ein fester Vorrat (`G.lichter`), nie neue Lichter anlegen. Treppen: höchstens .275 je Stufe.
- `assets/ui/`: Gold-Violett-Grafiken von RiCARDO (Rahmen, Leiste, Symbole).
- Test: `play.cjs <gebiet> innen` (Testspieler `tests/innenbot.js`: jeder Raum, jedes Rätsel, jede Truhe).

## Januar 2027: RiCARDOs Bilderbögen (Menschen, Drachen, Horte, Symbole)
- Modelle: `tools/aeru/leute.py` (elf Reisende), `tools/aeru/bogen.py` (neun große Drachen `ur_*`, Jungdrachen `jung_<art><farbe>`, neue Gegner), Nadim und `hand()`/`auge()` in `tools/aeru/drachen.py`. Der lilafarbene Drache vom Bogen wird nie verwendet.
- `js/chronik5.js`: zwei Akte und elf Bewohner für Reich 4, hinten an die Chronik angehängt (jetzt 36 Akte, 173 Schritte). Porträts: `PT` in `js/ui.js`.
- `js/hort.js` (`G.hort`, erbt von `Chronik`): acht Horte, Stand `S.hort = { da, mit, ep }`. Jungdrache läuft mit und sammelt, Zauber `ruf` über `G.hort.drachenruf()`. Test: `play.cjs sonnhof hort [von] [bis]`.
- `js/zuwachs.js`: neue Gegner, Kisten und Pulverfässer je Gebiet angehängt (`E.knall`). Reihenfolge nie ändern.
- `js/symbole.js` + `assets/ui/symbole.webp`: Symbole statt Emojis in Menüs und Anzeige.
