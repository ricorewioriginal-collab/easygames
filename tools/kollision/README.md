# Kollisions-Prüfung für RicoReWi World

- `messen.cjs <teil>`: misst per Playwright von oben, wo sichtbare Körper stehen, und schreibt Kacheln (`koll_<teil>.json`, Teile 0, 8, 16, 24, 32).
- `erzeugen.py`: vergleicht die zusammengeführte `koll.json` mit den vorhandenen Kollisionen, prüft die Erreichbarkeit aller Orte
  und schreibt `kollision.json` (`[x0, x1, z0, z1, h]`) → nach `ricorewi-world/data/kollision.json` kopieren.

Nach jedem Versetzen von Gebäuden neu ausführen. Die Skripte erwarten einen lokalen Webserver und die Dateien im aktuellen Ordner
(Pfade am Dateianfang anpassen). Saisonfest, Isla-Gelände, Bahn und Steg sind bewusst ausgenommen.
