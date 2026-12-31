# Figuren von SHOW ME YOUR VOICE

Mit diesen Skripten sind die Dateien in `show-me-your-voice/assets3d/` entstanden. Das Spiel selbst braucht sie nicht, nur wer Figuren ändern oder ergänzen will.

Quelle: MakeHuman-Daten (CC0), zusammengesetzt mit dem npm-Paket `ara3d` 0.34.0 (MIT) und `ara3d-data` 1.4.0. Das Paket kommt nicht ins Spiel, nur die fertigen Figuren.

Vorbereitung in diesem Ordner: `npm i`, dann `npm pack ara3d@0.34.0 ara3d-data@1.4.0 three@0.160.0` und nach `ara3d/`, `ara3d-data/`, `t160/` entpacken (jeweils mit Unterordner `package/`), `mkdir out`, `npx http-server . -p 8790`.

| Schritt | Befehl |
|---|---|
| Kandidaten, Jury, Rico beschreiben | `python3 cast.py none <ids> jobs.json` (Figuren stehen in `cast.py`, in der Datei `"animations": "none"` als Text setzen) |
| Einzelteile für den Avatar beschreiben | `python3 avatar.py` (schreibt `v0.json` bis `v3.json`) |
| Figuren erzeugen | `NODE_PATH=$(npm root -g) node gen.cjs - jobs.json` (nach `out/`) |
| Verkleinern und ins Spiel legen | `node pack-cast.mjs <ids>` und `node pack-avatar.mjs 0 1` |
| Bewegungen | `node moves.mjs` |
| Publikum (sechs vereinfachte Posen) | Spiel auf Port 8766 starten, `node crowd-dump.cjs`, `node crowd.mjs` |

Bärte und Locken entstehen erst im Spiel aus dünnen Haarlagen (`js/avatar3d.js`). Porträts und Kacheln: `tools/make-smyv-covers.cjs`.

Bewegungen teilweise aus der CMU Graphics Lab Motion Capture Database: The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
