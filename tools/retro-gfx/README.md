# Vorgerenderte Grafik für die Retro Gamesuite

Figuren und Landschaften entstehen als 3D-Modelle (Abstandsfunktionen in GLSL), werden beleuchtet gerendert und auf Spielgröße verkleinert.
Alles ist selbst gebaut, es stecken keine fremden Modelle oder Bilder darin.

```
export NODE_PATH=$(npm root -g)                      # braucht playwright (Chromium)
node tools/retro-gfx/render.cjs tools/retro-gfx/tapir-figuren.js      # Helden
node tools/retro-gfx/render.cjs tools/retro-gfx/tapir-wesen.js        # Gegner, Endgegner, Gegenstände
node tools/retro-gfx/render.cjs tools/retro-gfx/umwelt.js             # Bausteine der Landschaft → /tmp/env
python3 tools/retro-gfx/landschaft.py                                 # Kulissen, Boden, Kanten; wandelt PNG in WebP (Pillow, numpy)
```

Einzelne Figuren: Namen hinten anhängen (`… tapir-wesen.js boss0 pilz`), danach `python3 tools/retro-gfx/landschaft.py packen`.
Der Motor `retro-suite/js/welt.js` liest `retro-suite/gfx/<ordner>/index.json`; Level stehen als Text in `js/games/tapir.js`.

**Boxen, Basketball, Spielzeug, Turm, Blitzspiele, Fliesen:** `render.cjs` mit `boxen.js`, `korb.js`, `teppich.js`, `drei.js`, `zack.js` oder `fliesen.js`, danach die PNG in `retro-suite/gfx/<ordner>` verlustfrei in WebP wandeln und löschen. Negatives `pit` schaut von oben.

**TASCHI (Retro-Fassung):** `NODE_PATH=$(npm root -g) node tools/retro-gfx/taschi.cjs [kampf|welt|innen|daten]` rendert Taschis, Häuser, Pflanzen und Wahrzeichen direkt aus `taschi/src` nach `retro-suite/gfx/taschi` und schreibt Werte, Attacken und Gebiete in `index.json`. Nach Änderungen am 3D-Spiel neu ausführen.

**ZOTIK (Retro-Fassung):** `NODE_PATH=$(npm root -g) node tools/retro-gfx/zotik.cjs [held|monster|welt|daten]` rendert Zotik, Monster und Bauteile aus `zotik/models` nach `retro-suite/gfx/zotik` und übernimmt Kapiteltexte aus `zotik-src/src/main.js`.
