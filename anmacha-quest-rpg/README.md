# Aetherion – Das Lied der Vergessenen

Großes 3D-Rollenspiel mit eigener Geschichte. Läuft ohne Build (ES-Module, Three.js r160 in `vendor/`), offline, auf Handy, PC, TV und mit Controller.
Der Ordner heißt aus Gründen der Verträglichkeit weiter `anmacha-quest-rpg`.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/story.js`, `js/orte2.js` | Szenen, Ziele, Auslöser; Bewohner, Läden, Aufträge, Arena |
| `js/unsinn.js` | Easter Eggs (Ziege, Kiesel, Knopf, Wettstarren, Echo, Schild) samt Modellen, Aufruf über `spass`/`modell` in `LEUTE` |
| `js/raeume.js` | alle 120 Räume als Zeichenkarten (Legende oben in der Datei); Berge mit Höhenziffern `z`, Leitern `Y`, fahrenden Platten `bahn` und offenem Rand `offen`, Stockwerke (`ETAGE`), morscher Boden (`FALL`) |
| `js/data.js`, `js/logic.js` | Helden, Ausrüstung, IP-Künste, Zauber, Gegner, Geister; Kampfregeln ohne Grafik |
| `js/explore.js`, `js/battleview.js` | Erkundung mit Rätseln und Szenen; Kampf mit Takt, Kamera und Effekten |
| `js/welt.js`, `js/weltdaten.js`, `js/orte.js`, `js/bau.js`, `js/level.js`, `js/kit.js` | Weltkarte, Städte, Häuser, Höhlen, Gelände und Pflanzen |
| `js/kunst.js` | Schau zu jedem Zauber, jeder IP-Kunst und Gegnerfähigkeit: Ablauf, Licht, Klang (`k_*` aus `tools/aetherion/klaenge.py`), Klingenbögen je Waffe |
| `js/casino.js` | Casino: Kasse, Klangwalzen, Siebzehn und vier, Geisterrennen (nur Spielgold) |
| `js/himmel.js` | Tageslauf (`S.uhr`), Wetter je Landschaft, Nässe |
| `js/leben.js` | Tiere, Vögel, Fische, Fußspuren, Spaziergänger |
| `js/bild.js` | Bildaufbau: Leuchten, Farbstimmung, Korn (ab „Mittel“) |
| `js/schatten.js` | weiche Kontaktschatten |
| `js/tiefe.js` | Tiefe der Echos: 99 Ebenen aus einer Zufallszahl |
| `js/figur.js`, `js/cast.js`, `js/gear.js`, `js/rig.js`, `js/anims.js`, `js/monster.js` | Figuren, Bewegungen, Monster |
| `js/schmuck.js` | Sichtbare Ausrüstung: Motive für Waffen und Wappen, Kopfschmuck, Schilde, Schuhe, Halsbänder, Ringe, Sphärensteine (welches Teil wie aussieht: `OPTIK` in `js/data.js`) |
| `js/ui.js`, `js/titel.js`, `js/nav.js`, `js/input.js` | Menüs, Titel und Laden, Auswahl, Eingabe für alle Geräte |
| `js/save.js`, `js/erfolge.js`, `js/audio.js` | Spielstand (`anmachaQuest-aetherion-…`), Erfolge, Klang |
| `tiktok.js` | eigene TikTok-LIVE-Aktionen |

## Prüfen

```
node anmacha-quest-rpg/tests/ausruestung.mjs # jedes Teil hat Gestalt und Wirkung
node anmacha-quest-rpg/tests/raeume.mjs     # alle Räume lösbar
node anmacha-quest-rpg/tests/welt.mjs       # Wege auf der Weltkarte
node anmacha-quest-rpg/tests/balance.mjs    # Kämpfe von Stufe 1 bis zum Ende
node anmacha-quest-rpg/tests/tempo.mjs       # Tempo-Regelung: flüssig, ohne unnötig grob zu werden
```

`tests/bot.js` spielt die ganze Geschichte mit echten Eingaben im Browser durch, `tests/eingabe.py` prüft Tastatur, Controller und Touch,
`tests/*.html` zeigen Figuren, Monster, Räume, Welt und Szenen einzeln.

Musik und Monster neu erzeugen: `tools/aetherion/orchester.py` (braucht die VSCO-2-CE-Aufnahmen) und `tools/aetherion/monster.py`.
Herkunft und Lizenzen: [LIZENZEN.md](LIZENZEN.md).
