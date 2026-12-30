# Übergabe

Lies das zuerst, wenn du an Lumenau weiterarbeitest (Mensch oder neue Sitzung).

## Wo was liegt
- Quelltext: `lumenau-src/` (TypeScript, Three.js, Vite). Gebautes Spiel: `lumenau/` (eingecheckt, nicht von Hand ändern).
- Alte Adresse: `ricoville/` holt den Cloud-Spielstand von RicoVille ab und leitet weiter. Die Firestore-Sammlung heißt weiter `ricoville_cities` (Regeln sind so veröffentlicht).
- Einbindung in easygames: `modes.js`, `guides/lumenau.json` (erzeugt), `cloud/anmacha-gameach.js`, `cloud/anmacha-board.js`, `games.js` (Eintrag `lumenau`), `guides.js`, `README.md`, `tools/make-pwa.py` (`EIGENE`), `tools/test-cloud-games.cjs` (Cloud-Browsertest).
- Stand je Bereich: [STATUS.md](STATUS.md). Regeln: [GAMEPLAY_RULES.md](GAMEPLAY_RULES.md). Code-Aufbau: [ARCHITECTURE.md](ARCHITECTURE.md).

## Arbeitsweise
1. `cd lumenau-src && npm ci`
2. Ändern, dann `npm test`, `npm run test:e2e`, `npm run docs:catalog` und `npm run docs:guide` (wenn Kataloge geändert).
3. `npm run build:easygames`, im Repo-Hauptordner `node tools/check-games.js`.
4. Bei Änderungen an Shell-Dateien die Cache-Version in `public/sw.js` erhöhen; in `games.js` `EASYGAMES_BUILD` hochzählen.
5. Spielstand-Format ändern → `SCHEMA_VERSION` in `core/city.ts` erhöhen und `migrate()` in `core/save.ts` erweitern, plus Test.

## Regeln, die bleiben müssen
- Keine Namen, Texte, Grafiken, Klänge oder Logos anderer Spiele; keine Behauptung einer Verbindung.
- Keine Geheimnisse im Repo oder Client. Alles, was andere Spieler betrifft, muss durch die Firestore-Regeln begrenzt sein (Spark-Tarif, keine Cloud Functions); Regeländerungen immer mit `firebase/` testen.
- Nichts als getestet bezeichnen, was nicht getestet wurde.
- Andere Spiele, deren Caches und Spielstände nicht anfassen.

## Nächste sinnvolle Schritte
1. Auf echten Geräten spielen (iPhone/Safari, Android), Balancing der ersten Stunde nachschärfen.
2. Echtzeit-Besuch und Nachbarn mit zwei echten Geräten bzw. Google-Konten ausprobieren (Regeln vorher in der Konsole veröffentlichen, siehe FIREBASE_SETUP.md).
3. Weitere Aufgabenketten und Event-Deko (Saison-Events: `catalogs/quests.ts` EVENTS, Deko mit `event` in `catalogs/buildings.ts`).
