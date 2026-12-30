# PARTYVERSE

Brettspiel-Party in 3D: würfeln, laufen, Kronen kaufen und nach jeder Runde ein Minispiel. Eigene Figuren, Welten, Namen, Regeln und Musik; kein Material von Nintendo.

- **6 Welten mit je eigener Regel:** Wurzelwild (wandernde Brücken), Funkinsel (Vulkan), Prismara (Gipfel und Lawinen), Nova Nexus (Sprungtore und Meteore), Paradox City (Kronenbörse und U-Bahn), Infinity Carnival (drei Zelte)
- **27 Minispiele:** 16 jeder gegen jeden, 4 einer gegen drei, 4 zwei gegen zwei, 2 Duelle, 1 Bosskampf
- 8 Figuren mit eigenem Würfel, 13 Gegenstände, 5 Gefährten, 7 Bonuskronen (2 bis 3 je Partie), Endspurt
- **Modi:** Party und Minispiel-Arena; allein gegen Computergegner, bis zu 4 an einem Gerät, **🌐 online** per Link/Code/QR, TV-Modus (Brett auf dem Fernseher, Handys als Spieler)
- **Ein Bedienkonzept** für Tastatur, Touch, Controller und TV: Stick, A, B

## Entwicklung

```bash
cd partyverse && npm install
npm run dev      # Entwicklungsserver
npm run check    # Typen, Lint, Tests
npm run build    # baut nach partyverse/app (eingecheckt)
```

Danach im Hauptordner `node tools/build-sync.js`.

## Aufbau

```
shared/src/            reiner Code ohne DOM
  core/core.ts         Regeln als Generator: liefert Ereignisse, Fragen und Minispiel-Aufträge (Step)
  core/ai.ts           Computergegner auf dem Brett
  board/boards.ts      die 6 Bretter als Daten, build.ts baut daraus Felder und Wege
  mini/*.ts            27 Minispiele: feste Zeitschritte, Spielzustand als JSON, eigene Computergegner
client/src/
  app/                 Menüs, Räume, Speicher (partyverse.save), Erfolge
  game/                Sitzung (Gastgeber/Gast), Regie der Ereignisse, Abfragen, Anzeigen, Landschaften
  mini/                Bühnen und Kulissen der Minispiele
  render/              Engine, Materialien, Figuren, Modell-Pakete
client/public/         Modelle (packs, figuren), Musik, Effekte, Schrift, Vorschaubilder
```

Der Gastgeber rechnet alles: Er führt Regeln und Minispiele aus und schickt Ereignisse und 20 Zustände je Sekunde. Gäste senden nur Eingaben und Antworten. Fällt ein Gast aus, spielt der Computer weiter; mit demselben Namen kommt er zurück. Verbindung: `client/src/net/p2pLink.ts` über `../cloud/fire-peer.js`.

**Neues Minispiel:** Definition in `shared/src/mini/` (mit `init`, `step`, `bot`, `score`), Eintrag in `index.ts`, Kulisse in `client/src/mini/sets.ts`. `mini.test.ts` lässt Computergegner jedes Minispiel mehrfach spielen und prüft Dauer und Fairness.

**Modelle und Musik neu erzeugen:** `tools/partyverse/assets.py` und `tools/partyverse/musik.py` (Aufruf steht oben in den Dateien).

Lizenzen: [THIRD_PARTY.md](THIRD_PARTY.md)
