# FUNKELFALL – Quellen

Spielbare Fassung: `../funkelfall/` (statisch, ohne CDN). Hier liegen die Quellen dazu.

- `npm ci && node tools/build.mjs` baut `../funkelfall/funkelfall.js` (`--dev` ohne Verkleinern).
- `src/core` Spielregeln ohne Grafik (läuft auch in Node), `src/gfx` Darstellung (three.js), `src/game` Menüs, Eingaben, Ton, Speichern, `src/data` Figuren, Level, Tagesinsel.
- `npm test`: Ein Testspieler schafft alle 42 Level bei 60 und 30 Bildern pro Sekunde, dazu Mehrspieler- und Startprüfung.
- `node tools/anleitung.mjs` schreibt `../guides/funkelfall.json`, das Lösungsbuch kommt direkt aus den Leveldaten. Nach Änderungen an Leveln neu ausführen.
- Modelle: `python3 tools/export_modelle.py` (eigene Formen aus `tools/modelle.py` und `requisiten.py`), danach `node tools/lod.mjs`. Musik: `tools/musik.py` (FluidSynth, FluidR3 GM, MIT). Logo: `tools/logo.py` (Blender).
- `dev/`: Bilder und Rundgänge im Browser (`tour.cjs`, `titelbild.cjs`, `boss.cjs`), braucht einen Server auf Port 8123 im Repo-Ordner.
- Spielstand: `funkelfall-v1`. Beim ersten Start wird `kiko-sterneninseln-v1` übernommen, aber nicht verändert.
