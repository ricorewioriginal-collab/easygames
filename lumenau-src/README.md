# Lumenau – Stadt am Licht

Großes 3D-Städtebauspiel für easygames: Vor dreißig Jahren ist das Große Licht von Lumenau erloschen. Du bringst Stadt, Felder, Läden und Leuchtturm wieder zum Leben, erzählt in 8 Kapiteln mit 17 Filmszenen. Freunde besuchen sich in Echtzeit, helfen, schenken, eröffnen Filialen und jagen zusammen Laternen. Eine eigenständige Entwicklung mit eigenen Namen, Texten, Modellen und Klängen; Nachfolger von RicoVille (alte Städte werden übernommen).

- Spielen: <https://ricorewioriginal-collab.github.io/easygames/lumenau/>
- Technik: TypeScript (strict), Three.js, Vite, Vitest, Playwright. Keine weiteren Laufzeit-Abhängigkeiten.
- Alle Modelle entstehen per Code (Vertex-Farben, zusammengeführte Geometrien), alle Klänge per Web Audio.

## Schnellstart

```bash
cd lumenau-src
npm ci
npm run dev            # http://localhost:5173 (ohne Google-Speicher, der braucht ../cloud/)
npm test               # Unit-Tests (Regeln, Spielstand)
npm run test:e2e       # Browser-Tests (Desktop, Handy hoch, Handy quer)
npm run docs:guide     # guides/lumenau.json aus den Katalogen erzeugen
npm run build:easygames  # baut und kopiert nach ../lumenau/ (wird eingecheckt)
```

## Dokumentation

| Datei | Inhalt |
|---|---|
| [docs/HANDOFF.md](docs/HANDOFF.md) | Einstieg für die nächste Person/Sitzung: Stand, offene Punkte, nächste Schritte |
| [docs/STATUS.md](docs/STATUS.md) | Funktionsstand je Bereich (fertig, teilweise, offen) |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Aufbau des Codes, Datenfluss, Rendering |
| [docs/GAMEPLAY_RULES.md](docs/GAMEPLAY_RULES.md) | Alle Spielregeln und Formeln |
| [docs/CONTENT_CATALOG.md](docs/CONTENT_CATALOG.md) | Alle Gebäude, Pflanzen, Waren, Rezepte, Aufgaben (automatisch erzeugt) |
| [docs/FIREBASE_SETUP.md](docs/FIREBASE_SETUP.md) | Google-Speicher und Nachbarn (Firestore-Regeln, Spark) |
| [docs/SECURITY.md](docs/SECURITY.md) | Sicherheitsmodell und Grenzen |
| [docs/TESTING.md](docs/TESTING.md) | Tests und wie man sie ausführt |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Bauen, einchecken, Service Worker, Cache-Versionen |
| [CHANGELOG.md](CHANGELOG.md) | Versionen |
