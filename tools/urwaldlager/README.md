# Urwaldlager – Werkzeuge

- `motor/` – Grafikbibliothek `anmacha-urwaldlager/vendor/drei.js` bauen (three.js, postprocessing, n8ao, meshoptimizer):
  `npm i --include=dev --legacy-peer-deps`, dann `ZIEL=<repo>/anmacha-urwaldlager/vendor/drei.js node drei.mjs`.
- `pflanzen/laub.py <ziel>` – zeichnet den Blatt-Atlas (`textures/laub.webp`, `laub_n.webp`), nur numpy und Pillow.
- `figuren/` – Figuren und Bewegungen (`models/leute/*.glb`). Baut auf `tools/smyv-cast` auf (dort steht die Einrichtung):
  `python3 camp.py all all.json` → `node gen.cjs - all.json` → `node pack-camp.mjs <ids>`; Bewegungen: `python3 camp.py x mv.json 1` und `node mv-camp.mjs`.
- `zeichen.mjs <lucide-icons-ordner>` (mit `zeichen-teil.js`) – erzeugt `js/zeichen.js`, die Symbole anstelle von Emojis.
- `publikum-logo.cjs`, `logo.html` – rendert Publikumsbild (`textures/publikum.webp`) und Logo (`logo.webp`).
- `bild.cjs "<?abfrage>" "js@@wait s@@shot bild.png" [b] [h] [high|mid|low]` – Bildschirmfotos auch ohne Grafikkarte
  (Logik läuft ohne Zeichnen weiter); braucht einen Webserver auf Port 8080 im Repo-Hauptordner.
