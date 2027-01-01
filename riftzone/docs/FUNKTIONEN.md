# Umgesetzte Funktionen – ehrliche Übersicht

Stand: Januar 2027. „Umgesetzt“ heißt: im Spiel vorhanden, mit dem Spielsystem verbunden und durch Tests oder
Browserläufe geprüft. Einschränkungen stehen ausdrücklich dabei.

## Spielablauf

| Funktion | Stand |
| --- | --- |
| Vollständige Schleife Hauptmenü → Lobby → Match → Sieg/Ausscheiden → Ergebnis → Lobby | ✅ |
| Solo, Duo, Squad | ✅ Teams, Teamwertung, Niederschlagen statt Ausscheiden, Wiederbeleben (5 s halten) |
| Konfigurierbare Teilnehmerzahl bis 100 | ✅ offline 10–100, online per Server-Einstellung bzw. private Lobby |
| Einzelspieler mit Bots | ✅ läuft im Web Worker (gleicher Code wie der Server) |
| Riftfähre, Absprung, freier Fall, Sturzflug, steuerbarer Gleiter | ✅ Gleiter öffnet automatisch in 70 m Höhe |
| Schrumpfender Riftsturm | ✅ 7 Phasen, steigender Schaden, Zielkreis auf Karte/Minikarte, Tempo wählbar |
| Zufällige Beute | ✅ Bodenbeute an ~500 Punkten, Riftkisten, Munitionskisten (je Match neu ausgewürfelt) |
| Versorgungskisten aus der Luft | ✅ Phasen 1–4 schwebt eine Kiste am Schirm in den neuen Kreis (Schild mit Entfernung), zwei starke Waffen, Munition, Schildtank, Material |
| Wiedereinstieg im Team | ✅ Riftsplitter des Ausgeschiedenen 90 s lang aufheben → Rückkehr nach 5 s im freien Fall über dem Team (bis Sturmphase 5) |
| Ergebnis, EP, Herausforderungen | ✅ |
| Riftanomalien | ✅ ab Sturmphase 2 oft ein Ereignis für alle: Beuteregen, Heilnebel, Schildwelle, Nachschub (`ANOMALIES` in `match.ts`) |
| Rückkehr/Wiederbeleben ohne Altlasten | ✅ alte Eingaben, Stieransturm, Nachladen usw. werden gelöscht; nach Wiederverbindung im Aus gibt die KI die Figur ab (`tests/respawn.test.ts`) |

## Spielmodi

| Modus | Stand |
| --- | --- |
| Battle Royale, Ohne Bauen (mit Überschild), Neustart (Rückkehr, solange das Team lebt), Blitz (bewaffneter Start, schneller Sturm) | ✅ Regeln an einer Stelle: `shared/src/modes.ts` |
| Rangliste Bronze bis Riftlegende | ✅ Punkte je Gerät gespeichert, Bot-Stärke wächst mit dem Rang. Kein geräteübergreifender Vergleich |
| Live-Insel und Live-Treffpunkt (🌐 Online) | ✅ alle landen ohne Code auf derselben offenen Insel (bis 12 Menschen, Rest Bots, Einstieg mitten in der Runde, Rückkehr nach 4 s, Punktewertung über 10 min). Das eröffnende Gerät rechnet; geht es oder friert es ein, zieht die Insel um und eine neue Runde beginnt |
| Riftpass, Siegerkrone, Aufträge | ✅ |

## Bewegung & Kampf

| Funktion | Stand |
| --- | --- |
| Sprinten, Springen, Ducken, Rutschen, Klettern (Kanten bis 2,4 m), Schwimmen | ✅ |
| Fallschaden, Sprungpads | ✅ |
| Ausdauer beim Sprinten, Wandtritt, Abrollen, Türen im Sprint aufstoßen | ✅ |
| Kantensprung (Sprint-Sprung an Dach- oder Klippenkante trägt höher und weiter), Sprint-Kriechen im Niedergeschlagen-Zustand | ✅ in `movement.ts`, auch in der Vorhersage |
| Riftgeräte: Stoßwelle, Rauchkapsel, Flaschenrift, Notfallset | ✅ |
| Münzen, Riftautomaten, Werkbänke zum Aufwerten, mythische Seltenheit | ✅ |
| Drei Wächter mit Wachen, mythischer Waffe und Riftsiegel | ✅ |
| Markierungen für das ganze Team (Ort oder Gegner) | ✅ |
| Gleiter im Fall erneut öffnen (ab 12 m Höhe Springen drücken) | ✅ |
| Automatisch aufheben (Waffen/Heilung in freie Plätze, Munition, Material; fallen Gelassenes erst nach 4 s) | ✅ |
| 17 Waffen + Granate (u. a. Pistole, Revolver, MP, Wespe-Maschinenpistole, Sturmgewehr, Salvengewehr, MG, Rotations-MG mit Anlauf, Schrotflinten, Doppelflinte, Präzisionskarabiner, Jagd- und Präzisionsgewehr, Armbrust mit Bolzen im Bogen, Granatwerfer, Raketenwerfer); HUD-Symbole aus den 3D-Modellen | ✅ |
| Seltenheitsstufen (5), Munitionsarten (5), Magazine, Nachladen, Streuung, Rückstoß, Schadensabfall, Kopftreffer | ✅ |
| Treffererkennung | ✅ serverseitig per Strahl gegen Kapseln, mit Lag-Kompensation; Raketen/Granaten als Geschosse |
| Leben, Schild, 5 Heil-/Schildgegenstände | ✅ |
| Schnellzugriff (5 Plätze + Spitzhacke), Inventar mit Tauschen und Fallenlassen | ✅ |
| Ressourcenabbau (Holz/Stein/Metall) | ✅ |
| Bausystem (Wand, Boden, Rampe; 4-m-Raster, 2-m-Höhenstufen; Bauteile wachsen auf volle Stärke; Einsturz ohne Halt) | ✅ |
| Modus ohne Bauen | ✅ |
| Zerstörbare Objekte (Wände, Häuser, Bäume, Felsen, Autos, Zäune, Kisten …) | ✅ Fundamente und Brücken sind absichtlich unzerstörbar |
| Fahrzeug „Rift-Buggy“ (4 Sitze, Boost, Handbremse, Rammen, Schaden, Explosion) | ✅ Beifahrer können schießen |
| Seilrutschen | ✅ sieben je Insel, in beide Richtungen, auf der Karte eingezeichnet (`ziplines` in `worldgen.ts`) |
| Verstecke | ✅ Heuballen und Müllcontainer (`isHideout`) |
| Schnellchat | ✅ acht Sprüche fürs Team, am Live-Treffpunkt für alle in der Nähe (`chat.ts`) |
| Interaktive Objekte: Türen, Riftkisten, Munitionskisten, Sprungpads | ✅ |
| Bearbeiten gebauter Teile (Baumodus + Nachladen-Taste bzw. „✎ Bearbeiten“): Wand → Tür → Fenster → ganz, Boden → Loch → ganz, Rampe umdrehen; Ziel auch durch die Öffnung | ✅ |
| Dachstücke | ✅ Dach als viertes Bauteil (Taste H, Touch „Dach“, Controller Steuerkreuz rechts), flache Schräge auf Wandhöhe, Bearbeiten dreht es |

## Gegner-KI

| Funktion | Stand |
| --- | --- |
| Absprungziel (Team gemeinsam), Gleiten zum Ziel | ✅ |
| Navigation | ✅ Wegsuche (A*, `botpath.ts`) durch Türen, über Treppen, Leitern und Kanten; im Freien Hindernis-Taster, Ausweichen, Springen/Klettern. Unerreichbare Beute wird nach kurzer Zeit aufgegeben |
| Beute, Kisten, Waffenauswahl nach Entfernung | ✅ |
| Kampf mit Reaktionszeit, Zielfehler je Stufe, Seitwärtsbewegung, Abstand halten | ✅ |
| Rückzug/Deckung, Heilen, Wände/Rampen bauen unter Beschuss, Wiederbeleben, Zone verlassen | ✅ |
| Fahrzeuge fahren, Seilrutschen, Rufe im Schnellchat befolgen | ✅ |

## Welt & Grafik

| Funktion | Stand |
| --- | --- |
| Vorab berechnete Sonnenschatten und Umgebungsverdeckung für den Boden, gemalte Straßen mit Markierung, Bordstein und Pflaster | ✅ `render/shade.ts`, auch auf „Niedrig“ |
| Möblierte Häuser und Straßenrequisiten (32 Modelle) | ✅ `shared/src/props.ts`, `render/props.ts` |
| Wasser mit Tiefe und Brandung, Wolkenhimmel, Rauch, Staub, Riftringe | ✅ |
| Kopfteile, Rückenteile und Gleiter mit je eigener Form | ✅ `render/cosgear.ts` |
| Drei handgestaltete Inseln (je 1,5 × 1,5 km, 14 Orte, Fluss, Seen, Straßen, Brücken, Krater, Wächter): Aurelia, Frostmark (Winter, Schneefall), Sandmeer (Wüste, Tafelberge, Oase) | ✅ `shared/src/mapdef.ts`, Inselwahl mit Kartenbild im Modus-Menü. Live-Insel und eigener Server: immer Aurelia (ein Gelände je Serverprozess); Freundesräume: Insel des Gastgebers |
| ~80 Gebäude mit Stockwerken, Treppen, Fenstern, Türen, Dächern; Einzelgehöfte | ✅ |
| Terrain in 128-m-Abschnitten mit 4 Detailstufen, Ränder gegen Lücken, bedarfsgerechtes Laden/Freigeben | ✅ |
| InstancedMesh für alle Bauteile, Bäume, Felsen, Gras; Abschnitts-Sichtbarkeit; Figuren-LOD (volle Figur nah, Silhouette fern) | ✅ |
| Wasser, Himmel mit ziehenden Wolken, Sonne/Mond, Sterne, Tageszeit läuft im Match weiter, Regen und Nebel | ✅ |
| Echte, animierte Menschen (Quaternius, CC0) mit Bewegungen je Zustand; Zielen/Waffe halten/Bauen per Arm-IK | ✅ |
| Fototexturen (Poly Haven/ambientCG, CC0) für Gelände (Biom-Mischung, Fels an Hängen) und Gebäude (Putz, Ziegel, Holz, Dach, Metall …) | ✅ |
| Echte Bäume, Büsche, Felsen, Palmen, Kakteen aus Scans; PBR-Licht mit Umgebungsreflexen; detailliertere Waffenmodelle | ✅ |
| Adaptive Grafikprofile (Niedrig–Ultra, Automatik nach Bildrate), Auflösung, Sichtweite, Schatten, Bildratenbegrenzung | ✅ |
| GLTF/GLB-Modelle | ➖ nicht verwendet: alle Modelle entstehen im Code (keine fremden Assets nötig). Ein GLTF-Lader ist nicht eingebunden |
| Physik-Bibliothek (z. B. Rapier) | ➖ bewusst nicht verwendet: eine eigene, deterministische Kollision (Quader/Rampen/Höhenkarte) läuft identisch auf Server und Client und ist Voraussetzung für Vorhersage und Abgleich |

## Mehrspieler

| Funktion | Stand |
| --- | --- |
| Eigener Server (Node.js, Ubuntu, systemd, Docker) | ✅ siehe [SERVER.md](SERVER.md) |
| Öffentliche Warteschlangen, private Lobbys mit Code, Gruppen, Einladungen, Freundesliste mit Anwesenheit | ✅ |
| Autoritative Simulation, Vorhersage, Interpolation, Lag-Kompensation, Wiederverbindung | ✅ |
| Server-Rangliste | ✅ einfache JSON-Datei, Identität ohne Passwort (siehe Grenzen) |
| Sprachchat, Textchat | ❌ |

## Bedienung & Plattformen

| Funktion | Stand |
| --- | --- |
| Tastatur/Maus mit Pointer-Lock und frei belegbaren Tasten | ✅ |
| Touch: schwebender Stick, Wischen zum Umsehen, Feuern mit Mitdrehen, kontextabhängige Tasten, Größe/Deckkraft einstellbar, Auto-Feuer optional | ✅ |
| Gamepad (Standard-Belegung) | ✅ |
| Einstellungen: Grafik, Audio, Steuerung, Barrierefreiheit (Farbsehschwäche, Geräusch-Anzeige, Textgröße, reduzierte Bewegung, Kontrast), Online | ✅ |
| PWA (installierbar, offline nach erstem Laden) | ✅ über `tools/make-pwa.py` |
| Android | ✅ über die vorhandene easygames-App (WebView mit Offline-Sync) – keine eigene Paketierung nötig |
| Desktop-App | ➖ läuft im Browser bzw. als installierte PWA; eine native Hülle (z. B. Electron/Tauri) ist nicht enthalten |

## Kosmetik & Fortschritt

| Funktion | Stand |
| --- | --- |
| 12 Outfits, 8 Kopfbedeckungen, 6 Rückenteile, 6 Gleiter, 4 Spitzhacken, 6 Hauttöne, 10 Emotes, 4 Siegerposen | ✅ eigene Entwürfe |
| Stufen 1–50, EP aus Platzierung/Ausschaltungen/Kisten/…, Freischaltung nach Stufe | ✅ lokal im Browser gespeichert |
| Tägliche (3) und wöchentliche (2) Herausforderungen | ✅ |
| Statistik, Matchhistorie (50), lokale Bestenliste, Server-Rangliste | ✅ |
| Fortschritt geräteübergreifend | ❌ nur lokal (kein Konto) |

## Tests

- `npm test`: 44 Tests – Höhenkarte, Weltgenerierung, Raycasts, Bewegung (Gehen, Sprung, Stufen, Klettern, Rutschen,
  Gleiten, Determinismus), komplette Bot-Matches (Solo/Duo), Protokoll, Raum/Netz, Kampf (Aufheben, Treffer,
  Ernten, Bauen, Wiederbeleben), Einsturz, Zone, Fortschritt, Server-Lobby (Anmeldung, Gruppe, Matchmaking,
  Wiederverbindung, private Lobby, Ratenbegrenzung).
- `npm run test:e2e`: Browserlauf (Desktop und `--mobile`) mit Software-WebGL.
- `node e2e/live.mjs`: drei Browser auf der Live-Insel, Umzug des Gastgebers, eingefrorenes Gerät (Mini-Vermittler `e2e/emu.mjs`).
- `node e2e/p2p.mjs`: Freundesraum mit Code.
- `node e2e/online.mjs`: echter Server und zwei Browser im selben Duo-Team.

Leistungsmessung: Ein Match mit 100 Bots braucht im Node-Server im Mittel ~0,7 ms pro Simulationsschritt
(Spitzen ~17 ms). Die Bildrate im Browser hängt stark vom Gerät ab und konnte in der Entwicklungsumgebung nur mit
Software-Rendering geprüft werden – auf echten Handys bitte mit „Automatisch“ beginnen.
