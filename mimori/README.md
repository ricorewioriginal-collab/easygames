# Plapperpfoten (Ordner und ID: `mimori`)

Sprechendes 3D-Haustier für Handy, PC, TV, Controller, die Android- und die Windows-App. Nachfolger von „Mimori – Dein 3D-Haustier“; Ordner,
Spiel-ID und Speicherschlüssel (`easygames.mimori.v1`) sind geblieben, alte Spielstände werden übernommen. Die Wesen heißen weiter Mimoris.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `model.js` | Spielregeln ohne Anzeige: Bedürfnisse, Speisen, Tränke, Garten, Aufgaben, Sticker, Laden, Stufen (auch in Node testbar) |
| `mind.js` | Gedächtnis je Mimori: Fragen, Wesen, Tricks, Wünsche, Fundstücke, Tagebuch (Regeln, auch in Node testbar) |
| `household.js` | Familie, Räume, Möbel, Hochzeit, gemeinsame Kasse |
| `radio.js` | 13 echte Sender von laut.fm |
| `fallback.js` | Pflege ohne WebGL 2 (Test: `?flach=1`) |
| `js/engine.js` | Renderer: HDR, Bloom, Tiefenunschärfe, automatische Qualität (`low`, `mid`, `high`) |
| `js/pet.js`, `js/look.js`, `js/wear.js` | Fell, Skelett, Bewegungen, Mimik, Muster, Kleidung |
| `js/room.js`, `js/props.js`, `js/world.js`, `js/fx.js` | Räume, Gegenstände, Kamera, Bälle, Schaum, Wetter, Partikel |
| `js/audio.js` | Musik, Geräusche, Stimmen, Nachplappern (Mikrofon nur auf Knopfdruck, Aufnahme bleibt im Speicher des Geräts) |
| `js/game.js`, `js/apps.js`, `js/ui.js` | Spielkern, PfotenPhone, Bedienung |
| `js/mini.js` | zwölf Minispiele in einem gemeinsamen Rahmen |
| `js/memory.js` | Gedächtnis im Spiel: Begrüßung, Fragen, Erinnerungen, Tricks üben, eigene Wörter (Aufnahmen in IndexedDB, nur auf dem Gerät) |
| `js/quatsch.js` | Quatschkiste (Effekte aus `js/live.js` im normalen Spiel), Plappi-Besuche, Rache auf dem Bildschirm |
| `js/walk.js` | Spaziergang: vier Wege, Begegnungen (`EV`), echte Schritte über den Bewegungssensor |
| `js/live.js`, `tiktok.js` | TikTok-LIVE-Modus und Schnittstelle zu `../stream-tiktok.js` |

## Grafik und Ton neu erzeugen

Alles unter `assets/` stammt aus den Skripten in `tools/mimori-studio/` (Modelle und Lichtkarten mit Blender/Cycles, Stimmen mit Piper, Musik
und Geräusche mit NumPy). Es sind keine fremden Bilder, Modelle oder Aufnahmen enthalten. `assets/` und `vendor/` werden vom Service Worker zuerst
aus dem Speicher geladen: **nach jeder Änderung daran in `sw.js` die Nummer in `CACHE` erhöhen**, neue Dateien dort eintragen.

Spaziergang: `walk.py` schreibt `assets/walk.bin`. Zweiter Sprachsatz: `voices2.py` liest Fragen und Antworten aus `mind.js` und schreibt `voice/hoch.bin`
(Fluffi, Foxi) und `voice/tief.bin` (Nubbi, Drachi). Neue Fragen in `mind.js` brauchen deshalb einen neuen Sprachsatz, `test-mimori.cjs` prüft das.

## Testen

- `node tools/test-mimori.cjs`, `test-mimori-home.cjs`, `test-mimori-radio.cjs`, `test-mimori-live.cjs`: Regeln, Familie, Radio, TikTok-Belegung
- `NODE_PATH=$(npm root -g) node tools/test-mimori-browser.cjs`: Start, Pflege, alle Minispiele, LIVE-Modus und Ansicht ohne 3D im Browser
- In der Konsole: `PLAPPER.testHour = 23`, `PLAPPER.testWeather = 'schnee'`, `PLAPPER.effect('riese')`, `PLAPPER.live.start(true)`
