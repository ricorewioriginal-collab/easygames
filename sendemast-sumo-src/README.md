# WUCHTKRONE – Quellen

Spielbare Fassung: `../sendemast-sumo/` (statisch, ohne CDN). Der Ordnername und die Kennung `sendemast-sumo` bleiben, damit Links, Spielstände, Rangliste und installierte Apps weiterlaufen.

- `npm ci && node tools/build.mjs` baut `../sendemast-sumo/wuchtkrone.js` (`--dev` ohne Verkleinern, `--schau` für die Modellschau in `dev/`).
- `src/core` Spielregeln ohne Grafik (läuft auch in Node), `src/gfx` Darstellung (three.js), `src/game` Bühne, Eingaben, Ton, Netz, Stream-Aktionen, Speichern, `src/data` Ringer, Arenen, Kampagne, `src/main.js` Menüs und Ablauf.
- `node --test tests/kampf.test.js` prüft die Regeln. `NODE_PATH=$(npm root -g) node tests/spiel.cjs [pc pad handy alt]` und `tests/online.cjs` prüfen den Ablauf im Browser.
- `node tools/anleitung.mjs` schreibt `../guides/sendemast-sumo.json` aus den Spieldaten. Nach Änderungen an Ringern, Arenen oder Kämpfen neu ausführen.
- `NODE_PATH=$(npm root -g) node tools/bilder.cjs [f a l c]` rendert Porträts, Arenabilder, Schriftzug und `card.jpg` mit dem Spiel selbst.
- Modelle: `tools/sdf.py`, `figuren.py`, `requisiten.py`, `export.py` (eigene Formen), danach `node tools/packen.mjs`. Pflanzen: `tools/natur.mjs`. Musik: `tools/musik.py` (nutzt `../funkelfall-src/tools/musik.py`).

## Herkunft und Lizenzen

- Figuren, Requisiten, Arenen, Musik (Kompositionen) und Klänge: eigens für dieses Spiel erstellt.
- Texturen und Pflanzen: Poly Haven, CC0.
- Instrumente der Musik: FluidR3 GM, MIT.
- Schriften: Dela Gothic One, Copyright 2020 The Dela Gothic Project Authors (https://github.com/syakuzen/DelaGothic), und Fredoka, beide SIL Open Font License 1.1.
- three.js und meshoptimizer: MIT.
