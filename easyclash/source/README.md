# EASYCLASH – Werkstatt

Nichts davon wird im Spiel geladen (`build-sync` lässt `source/` aus).

- **Modelle, Klänge, Musik:** `node tools/make-easyclash-assets.mjs` kopiert sie aus den anderen easygames, `tools/pack-easyclash-glb.mjs` verkleinert sie (Figuren 1024 px, Umgebung 1024 px).
- **`bake-aetherion.html`:** baut die Aetherion-Helden aus `anmacha-quest-rpg/` einmal zusammen und gibt sie als GLB aus (`assets/fig/aren.glb`, `lyra`-Variante heißt `aelyra.glb` usw.).
- **`bake-bilder.html`, `bake-arena.html`:** Kämpferbilder und Arena-Vorschauen. Server im Repo-Ordner starten (`python3 -m http.server 8766`), dann `NODE_PATH=$(npm root -g) node tools/make-easyclash-bilder.cjs [figuren|arenen|id …]`.
- **Neue Kämpfer:** Eintrag in `js/fighters.js` (Figur, Kampfstil, Element, zwei Spezialangriffe, Ultimate, Verwandlungen), dann das Bild backen.
- **Neue Arenen:** Eintrag in `js/stagedata.js` und Aufbau in `js/world.js`.

## Aufbau

`sim.js` (Kampfregeln, 60 Schritte je Sekunde, ohne Grafik) und `wrestle.js` (Wrestling-Regeln) laufen auch in Node.
`view.js`/`wview.js` zeigen den Zustand, `app.js` hält alles zusammen. Online schickt der Gastgeber Eingaben und Prüfstände, der Gast rechnet mit.
Die 69 Steckbriefe der ersten Fassung (`../figuren/roster.js`) nutzen auch `bowling-bahn` und `anmacha-funkparcours`, die alten Wesen-Körper (`../figuren/model.js`) nur noch diese beiden.

## Tests

- `node easyclash/tests/sim.test.mjs`, `node easyclash/tests/wrestle.test.mjs`
- mit laufendem Server: `NODE_PATH=$(npm root -g) node easyclash/tests/e2e.cjs` und `… online.cjs`
