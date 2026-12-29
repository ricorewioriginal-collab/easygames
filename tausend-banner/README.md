# Tausend Banner – Krieger der Drei Höfe

3D-Schlachten-Action: ein Held gegen Hunderte Soldaten. Eigene Welt, eigene Figuren, eigene Geschichte; genutzt werden nur
allgemeine Spielmechaniken des Genres. Läuft ohne Build (ES-Module, Three.js r160 in `vendor/`), offline und auf Handy, PC, TV und mit Controller.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/rig.js` | Skelett (23 Knochen), Körper aus `../figuren/`, Baukasten für Rüstungen, Detailtexturen, Figuren-Material |
| `js/looks.js` | Rüstungen, Frisuren, Helme, Waffen (im Code gebaut) |
| `js/cast.js` | Höfe, Helden mit Werten und Aussehen, Offiziersvarianten, Truppen |
| `js/anims.js` | Bewegungen: Angriffe aus kurzen Beschreibungen (`sl` Hieb, `th` Stich, `sp` Drehung, `slam`, `rise`, `seq`) per inverser Kinematik; Laufen, Rollen aus `../figuren/anim.glb` |
| `js/crowd.js` | Truppen als Instanzen mit Animationstextur, Verhalten, Treffer, Pfeile |
| `js/fighter.js` | Helden und Offiziere: Ketten, Drachenzorn, Block, Treffer, Reiten, Computergegner |
| `js/battle.js` | Ablauf: Lager, Tore, Moral, Ereignisse, Gegenstände, Prüfungen, Kamera |
| `js/maps.js`, `js/stages.js` | Karten (Plätze und Wege) und Feldzüge (Offiziere, Ereignisse, Texte) – nur Daten |
| `js/wege.js` | Heldenwege (11 × 3 Kapitel) und Schlacht des Tages: aus kurzen Texten wird eine vollständige Schlacht gebaut |
| `js/waffen.js`, `js/auftrag.js` | Waffen mit Seltenheit und Eigenschaften; Tagesaufträge und Erfolge (`anmacha-gameach.tausend-banner`) |
| `js/netz.js` | Zu zweit über zwei Geräte: Leitung (`../cloud/fire-peer.js`) und Abgleich |
| `js/world.js` | Gelände, Bauten, Bäume, Gras, Himmel, Wetter, Wasser aus den Kartendaten |
| `js/fx.js`, `js/horse.js` | Effekte, Waffenspuren, Umhänge; Pferd |
| `js/main.js`, `js/ui.js`, `js/input.js`, `js/audio.js`, `js/save.js` | Menüs und Schleife, Anzeige, Eingabe, Klang, Spielstand (`tausendbanner-…`) |
| `tiktok.js` | Eigene TikTok-LIVE-Aktionen (Heilung, Leibgarde, Hinterhalt, Offizier mit Zuschauernamen …) |

## Zu zweit über zwei Geräte

Der Gastgeber rechnet Truppen, Offiziere, Lager und Gegenstände und schickt rund 18-mal je Sekunde den Stand (Figuren als JSON, Truppen binär, etwa
20–40 kB/s). Jedes Gerät rechnet den eigenen Helden selbst, deshalb gibt es beim Kämpfen keine Verzögerung; Treffer werden dem anderen Gerät gemeldet.
Figuren des anderen Geräts sind „Puppen“ (`f.pup`). Neue Wirkungen in `fx`, `snd`, `ui` oder `audio` zeichnet `Netz.wrap()` auf; ändert sich das
Nachrichtenformat, `VERSION` in `js/netz.js` erhöhen (sonst verbinden sich alte und neue Fassungen).

Neue Schlacht: Eintrag in `js/stages.js`, neue Karte: Eintrag in `js/maps.js`. Danach prüfen:

```
node --test --experimental-default-type=module tausend-banner/tests/schlachten.test.mjs
```

Musik und Klänge neu berechnen: `python3 tools/tausend-banner/klang.py`.

## Herkunft und Lizenzen

- **Eigene Arbeiten:** Rüstungen, Waffen, Helme, Pferd, Bauten, Karten, Angriffsbewegungen, Effekte, Musik (`assets/music/`) und alle Klänge
  aus `tools/tausend-banner/klang.py`.
- **Grundkörper und Laufbewegungen:** Quaternius „Universal Base Characters“, „Universal Animation Library“ (CC0), über `../figuren/`;
  `assets/fig/soldat.json` ist eine vereinfachte Dreiecksliste davon.
- **Bäume, Busch, Felsen (`assets/nature.glb`):** Poly Haven (CC0), übernommen aus `../riftzone/`.
- **Oberflächen (`assets/tex/`):** Poly Haven (CC0), Wüstenboden ambientCG Ground090 (CC0).
- **Einzelne Geräusche** (Schwung, Schritte, Sprung, Landung, Holz, Glas, Tür, Menü, Umgebung): CC0, Liste in `../riftzone/THIRD_PARTY.md`; Wiehern: gemeinfrei (Wikimedia Commons „Wiehern.ogg“).
- **Schriften:** Noto Serif CJK (SIL OFL 1.1, Auswahl der Zeichen) und Saira Condensed (SIL OFL 1.1, `assets/fonts/OFL.txt`).
- **Three.js r160:** MIT (`vendor/LICENSE.three.txt`).
