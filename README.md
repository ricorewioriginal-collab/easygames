<p align="center"><img src="branding/easygames-logo-lockup.png" alt="easygames by RicoReWi × AnMaCha" width="720"></p>

# easygames

Minispiele für Browser und Handy – jedes Spiel in einem eigenen Verzeichnis.
Spieleliste (GitHub Pages): https://ricorewioriginal-collab.github.io/easygames/

| Spiel | Verzeichnis |
|---|---|
| Easygames Train Simulator 3D – Eisenbahnsimulator mit Kinder- und Normalmodus: 4 nachgebildete Strecken und 4 Fantasiewelten, 11 Führerstände, Fahrphysik, Signale/PZB als Spielmodell, Fahrplan, Güterverkehr, Rangieren, Stellwerk, 64 Szenarien, Karriere, Bahngesellschaft, Strecken-Editor, offline spielbar (TypeScript, Three.js + esbuild; Quelltext in [`ricorail/source/`](ricorail/source/)) | [`ricorail/`](ricorail/) |
| Lumenau – Stadt am Licht (Nachfolger von RicoVille) – großes 3D-Städtebauspiel: Geschichte in 8 Kapiteln mit 17 Filmszenen, über 150 Gebäude, Felder, Tiere, Produktionsketten, Läden, Kundenaufträge, 16 Sammlungen, Leuchtturm-Projekt, Stadtmomente; 🌐 online in Echtzeit Freunde besuchen, aushelfen, schenken, Filialen, Lichterjagd; Modi Nostalgisch/Entspannt/Kreativ, offline spielbar als PWA, optionaler Google-Spielstand (TypeScript, Three.js + Vite; Quelltext in [`lumenau-src/`](lumenau-src/), gebautes Ergebnis eingecheckt) | [`lumenau/`](lumenau/) |
| RicoPoly 3D – Deine Städte, dein Sender! Grundstücks-Brettspiel in 3D mit eigener Bezahl-Mechanik (Bargeld, EC-Karte oder Kombi), Städten und Projekten aus easygames, RicoReWi und RicoReWi Radio, vier Welten, 30 Figuren, Computergegnern in drei Stufen, Spiel an einem Gerät und Online-Räumen per Code/Link (Gastgeber prüft alle Züge); Deutsch/Englisch, Google-Spielstand (Three.js, Klänge im Browser erzeugt) | [`ricopoly/`](ricopoly/) |
| RicoReWi World – die begehbare Live-Welt von RicoReWi Radio: alle Spieler zusammen, 13 Sender-Clubs mit Live-Radio, Raum-Chat, Mall, Freibad, Autos; dazu das Leben aus RicoLife: Bedürfnisse, Stimmung, 12 Fähigkeiten, Berufe bei RicoReWi Radio und im Café, Ereignisse, Freundschaften und ein eigenes Grundstück zum Bauen und Einrichten (über 140 Objekte); Regenbogenviertel mit Kiez-Meile und Märchengarten (Bau `js/regenbogen.js`, Ablauf `js/pride.js`, Ausbau mit Tarek, Rennen, Werkstatt und Flugschule `js/pride2.js`, neun Inseln `js/inseln.js`, Minispiele `js/minis.js`, Texte `data/regenbogen*.json`, Romane `data/romane/`); Neo City mit fliegenden Autos (`js/future.js`), Nexus Lounge, Raritäten und Abzeichen (`js/szene.js`), freiwilliger Action-Modus ab 18 mit Fahndung (`js/action.js`; Figuren nach echten Menschen bekommen `real: true` und sind geschützt) und Story in acht Missionen (`js/story.js`); der Norden mit Skyline Bay, Mount Frequenz, Hafen und Aurora Key (`js/nord.js`), Rennserie und Master-Tapes (`js/rennen.js`), Weltkarte mit Navi (`js/karte.js`), Haupt- und Pausenmenü (`js/haupt.js`, `haupt.css`) | [`ricorewi-world/`](ricorewi-world/) |
| Flattersturm (früher Rico Flap 3D) – Flatter-Klassiker mit eigener Three.js-Grafik: Klassik, Reise (10 Etappen in 5 Welten), Vogeljagd mit Schießen, Power-ups, Leben und Bossen, dazu drei TikTok-LIVE-Spielarten; Touch, Tastatur, Maus, TV und Gamecontroller, Google-Spielstand. Kennung `rico-flap` und Spielstand sind geblieben | [`rico-flap/`](rico-flap/) |
| FUNKELFALL – 3D-Inselabenteuer (Nachfolger von KIKO): 42 Level in sechs Welten, sechs Bosse, Tagesinsel, bis zu vier Spieler an einem Gerät, Touch, Tastatur, TV und Controller, 15 TikTok-LIVE-Aktionen; Quellcode in [`funkelfall-src/`](funkelfall-src/) | [`funkelfall/`](funkelfall/) |
| Krawallvögel 3D – Schleuder-Physikspiel mit 150 Leveln in 10 Sender-Welten, 8 Vogelarten mit Fähigkeiten, 6 Schweinetypen, Glas/Holz/Stein/TNT, Endgegner König Grunz, Power-ups, goldene Sender-Kisten und Senderwand; Touch, Maus, Tastatur, Gamecontroller, Google-Spielstand, Offline-PWA (Three.js + planck.js, Sounds und Musik im Browser erzeugt; Tests: `node tools/test-krawallvoegel.cjs`) | [`krawallvoegel/`](krawallvoegel/) |
| Skate Legends – Skateboard-Spiel in 3D mit Konsolen-Menüs: 5 Parks (Hafenkante, Dachgarten, Neonbucht, Gleisdepot, Trockenkanal) mit Rampen, Pools, Rails, Ledges, Treppen und versteckten Bereichen, über 40 Flip-, Grab-, Grind-, Lip- und Manual-Tricks, Wallrides, Drehungen bis 1080, Combos, Gaps und Spezialtricks; Karriere mit 60 Zielen, Stat-Punkte, Wettbewerb mit Medaillen, Highscore-Lauf, Freies Fahren, Duell und S-K-A-T-E für 2–4 Spieler an einem Gerät, Park-Editor (16 Bauteile, 8 eigene Parks), Replays, spielbare Stars Zotik, Ricardo, Andrew und Marco plus 6 Skater und vollständiger Skater-Editor, 11 Boards, eigene Musik; Touch, Maus, Tastatur, Gamecontroller, Offline-PWA, Google-Spielstand (Babylon.js + Vite, Name zentral in `concrete-pulse-src/src/brand.js`, Ordner/ID bleiben `concrete-pulse`, Quelle in `concrete-pulse-src/`, bauen: `cd concrete-pulse-src && npm i && npx vite build`, danach `python3 tools/make-pwa.py concrete-pulse`) | [`concrete-pulse/`](concrete-pulse/) |
| Pestwacht – Die letzte Zuflucht – Überlebens-, Aufbau- und 4X-Strategiespiel in 3D: ummauerte Stadt mit 34 Gebäudearten (bauen, verbessern, versetzen, abreißen, reparieren), Bewohner, Kranke und Seuche, 10 Rohstoffe, 3 Forschungsbäume, 12 Helden, 6 Truppenarten, Seuchenwellen mit 5 Feindarten und 3 Bossen, beobachtbare Schlachten, Weltkarte mit Kriegsnebel und Expeditionen, 8 Computer-Fraktionen mit Wirtschaft, Expansion, Diplomatie, Bündnissen und Kriegen untereinander (Utility-KI nach denselben Regeln wie der Spieler), Kampagne mit 5 Kapiteln und Freies Spiel, Ereignisse, Tages-/Wochenaufgaben, Erfolge, 3 Speicherplätze + Autosave, Export/Import, Offline-Fortschritt; Touch, Maus, Tastatur, Gamecontroller, Offline-PWA, Google-Spielstand (Three.js r128 lokal, Modelle und Klänge im Browser erzeugt; Tests: `node --test pestwacht/tests/*.test.js`, Browser: `node pestwacht/tests/smoke.cjs`) | [`pestwacht/`](pestwacht/) |
| Funkblasen – Bubble Shooter: 3D-Kugeln auf festem Sechseckgitter, 150 Level in 10 Welten, Endlosmodus, Tagesaufgabe, Freies Spiel, Spezialblasen (Bombe, Regenbogen, Blitz, Eis, Kette, Stern), Kristalle, Steine, Schalter, 30 Erfolge, Designs nur zur Optik, Maskottchen Funki; Touch, Maus, Tastatur, Gamecontroller, Google-Spielstand, Offline-PWA (Three.js, Sounds und Musik im Browser erzeugt; Tests: `node --test funkblasen/tests/*.test.js`) | [`funkblasen/`](funkblasen/) |
| ColorPop Universe – Die bunte Welt der knallenden Steine: SameGame-Knobelspiel mit 300 geprüften Leveln in 12 Welten, Spezialsteinen und Hindernissen, 14 Modi (Klassiker, Zen, Sprint, Zeitattacke, Zuglimit, Puzzle-Labor, Farbchaos, Gravitation+, Daily Pop, Wochenliga, Endlos-Turm, KI-Duell, Lokal zu zweit), 53 Erfolge, 38 Designs, prozeduraler Musik, Touch/Maus/Tastatur/Controller, Offline-PWA, Google-Spielstand | [`colorpop-universe/`](colorpop-universe/) |
| AnMaCha Radio Maze 3D – Arcade-Labyrinth-Klassiker in 3D mit Original-Regeln, 60 Level, Senderlogos als Bonus, Google-Spielstand, Offline-PWA (Three.js) | [`radio-maze/`](radio-maze/) |
| ZEITSPRUNG WISSEN – moderierte 3D-Wissensshow nach dem Zeitstrahl-Prinzip: 236 Ereignisse aus Geschichte, Politik, Erdkunde, Wissenschaft und Kultur (776 v. Chr. bis heute), 377 Wissensfragen, „Was war zuerst?“-Runden, 38 Bildrätsel, 16 historische Clips von Wikimedia Commons und 25 Songs zu Ereignissen über Deezer; A–D-Jahreswahl oder Zeitstrahl, TV-Handys per WR-Code/PIN, Google-Speicherung | [`zeitsprung-wissen/`](zeitsprung-wissen/) |
| ZEITSPRUNG CASTINGSHOW – moderierte 3D-Castingshow-Quizshow nach dem Zeitstrahl-Prinzip: 265 Show-Momente, 1247 Fragen zu DSDS (alle Sieger und Top 10), Das Supertalent, The Voice, Popstars, GNTM, Idol, X Factor und Got Talent, 31 YouTube-Videos, 44 Siegersongs über Deezer und 31 Bildrätsel; A–D-Jahreswahl oder Zeitstrahl, TV-Handys per WR-Code/PIN, Google-Speicherung | [`zeitsprung-castingshow/`](zeitsprung-castingshow/) |
| ZEITSPRUNG MOVIE – moderierte 3D-Filmshow mit 398 Fragen: 318 Quizfragen, 38 Filmmusik- und Serienintro-Hörfragen über Deezer/Spotify sowie 42 Bildrätsel; 12 eingebettete Trailer, A–D-Jahreswahl oder Zeitleiste, TV-Handys per WR-Code/PIN und Google-Speicherung | [`zeitsprung-movie/`](zeitsprung-movie/) |
| ZEITSPRUNG RADIO – moderierte 3D-Musikshow für TV, Smartphone und PC: 790 Quizfragen zu Charts, Jahrescharts, Künstlern, Songtiteln, Biografien, gemeinfreien Songtexten, ESC, DSDS, Popstars und The Voice; Musikrunden mit A–D-Jahreswahl oder Zeitleiste und Deezer/Spotify-Playern, WebRTC-Handys per WR-Code/PIN, Google-Speicherung und installierbare App. | [`zeitsprung-radio/`](zeitsprung-radio/) |
| ZOTIK – Die Splitter der Welten – 3D-Action-Rollenspiel mit 10 Kapiteln plus Endspiel und vielen Märchenwelten, wählbarem Kampfsystem (Echtzeit oder Rundenkampf), Begleitern mit eigener Stufe, Rätseln, Zwischensequenzen, drei Enden, Arena mit Superbossen, Fotomodus, Casino, Halle der 100, Neuem Spiel+ und verwandelbarer Nautilux mit Werkstatt (Three.js + Vite; Quelltext in [`zotik-src/`](zotik-src/), Build in `zotik/`) | [`zotik/`](zotik/) |
| Funkrenner – zwei Laufspiele: Abenteuerlauf (Hindernisse, Abzweigungen) und Blitzlauf (Loopings, Boost, Bosse) in 6 Welten mit 6 Helden (Three.js) | [`funkrenner/`](funkrenner/) |
| Royal Radio Match 3D – 3D-Match-3: 200 Level in 10 Radio-Welten, Spezialteile und Kombos, Funkhaus-Ausbau, Bonuslevel, Duell (lokal/KI) (Three.js, Sounds im Browser erzeugt) | [`anmacha-radio-match/`](anmacha-radio-match/) |
| AnMaCha Pinball – 3D-Flipper mit 13 Tischen (Three.js) | [`anmacha-flipper/`](anmacha-flipper/) (Ordnername bleibt) |
| SHOW ME YOUR VOICE – Castingshow-Spiel zur TikTok-Show von RicoReWi: Avatar, Casting mit Jury-Gespräch, Zugabe und Goldenem Ticket, Gruppen-Recall, Mottoshow, Battle, Halbfinale und Finale; eigene Jury mit offenen Kriterien, Community-Voting mit Zitterbank, Backstage-Ereignisse, Training, Winterglanz-Gala, Show-Archiv (YouTube). Noten live aus den laut.fm-Sendern der RicoReWi-Familie (Quelle wird angezeigt), sonst eigene Beats | [`show-me-your-voice/`](show-me-your-voice/) |
| PRISMRUSH – hypnotisches 3D-Rhythmusspiel: 32 Level in 4 Welten, 13 Modi (Kampagne, Endlos, Tagesrhythmus, Sprint 90, Remix, Zen, Präzision, Spiegelwelt, Turbo, Blindflug, Gleitflug, Wandlauf, Tutorial), Combos, Overdrive, 19 freischaltbare Effekte, installierbar als PWA (TypeScript, Three.js + Vite, Musik und Sounds im Browser erzeugt; Quelltext in [`prismrush-src/`](prismrush-src/), gebautes Ergebnis eingecheckt) | [`prismrush/`](prismrush/) |
| AnMaCha Memory – modernes Memory mit den Sender-Logos (reines HTML/CSS, ohne Bibliothek) | [`anmacha-memory/`](anmacha-memory/) |
| Aetherion – Das Lied der Vergessenen: großes 3D-Rollenspiel (Three.js r160, ohne Build) mit eigener Geschichte, 6 Helden, 9 mehrstöckigen Höhlen und 7 Schreinen mit 93 geprüften Räumen, Weltkarte mit Boot, U-Boot und Luftschiff, 3 Königreichen, begehbarem Casino, Rundenkampf mit Takt, Schwächen und IP-Künsten, Ausrüstung sichtbar an der Figur, 7 Kapselgeistern, Tiefe der Echos (99 Ebenen), Aufträgen, Arena, zwei Enden und Neuem Lied; Musik mit Aufnahmen echter Instrumente ([README](anmacha-quest-rpg/README.md)) | [`anmacha-quest-rpg/`](anmacha-quest-rpg/) |
| AnMaCha Snake 3D – Snake mit Sender-Logos als Futter (Three.js, Sounds werden im Browser erzeugt) | [`anmacha-snake/`](anmacha-snake/) |
| AnMaCha Tower Defense – Cinematic-3D-Tower-Defense mit Sender-Logo-Türmen: Nachtstadt, Bloom, Schatten, Kamerafahrt, 8 modellierte Turm-Arten, 25 Wellen, 3 Karten (Three.js + Vite; Quelltext in [`anmacha-tower-defense-src/`](anmacha-tower-defense-src/), gebautes Ergebnis eingecheckt; Sounds & Musik im Browser erzeugt) | [`anmacha-tower-defense/`](anmacha-tower-defense/) |
| Machst du mich an? – Das Quiz! – TV-Quizshow im 3D-Studio (Three.js, Sounds werden im Browser erzeugt) | [`anmacha-quiz/`](anmacha-quiz/) |
| AnMaCha Koffer DEALER – Dealer-Show mit 13 Flightcases (Three.js, Sounds werden im Browser erzeugt) | [`anmacha-koffer-dealer/`](anmacha-koffer-dealer/) |
| Kart Rush: Weltentour – 3D-Arcade-Kartrennen, Splitscreen mit Handys als Lenkrad, 36 Strecken, 5 Arenen, 34 Fahrer (echte Leute und Fantasie, Zotik alt und neu), Oma-Welt, bis zu 4 Controller, TikTok-LIVE-Modus (Three.js r160 als Module, eigene Musik und Effekte als Audiodateien) | [`anmacha-kart/`](anmacha-kart/) |
| AnMaCha Casino – 3D-Casino mit Spielgeld (€/$): 18 Spielautomaten (u. a. Gold Reels mit Sender-Logos, Expanding Wild im Tempel des Anubis, Walking Wilds in Star Fruits, Nugget-Feature mit bis zu 3 Feldern, Freispiele mit Upgrade, klebenden Wilds und Multiplikator, Bonusspiele mit Schatzwahl und Bonusrad, Buch-Freispiele, 243 Wege, Hold & Win mit Jackpots, Wild-Respin), wechselnde Glücks-Features mit Goldhammer, Nachdreh, Mystery-Jackpot, Kartenrisiko mit Farbe oder Symbol, Sonderspiel-Leiter, Roulette, Blackjack, Video-Poker, Glücksrad; Touch, Tastatur, Gamecontroller (Three.js, Sounds im Browser erzeugt; Tests: `node anmacha-gold-reels/tests/logic-tests.js`) | [`anmacha-gold-reels/`](anmacha-gold-reels/) (Ordnername bleibt) |
| Marktrausch – Supermarkt-Simulator (3D, Handy, PC, Controller & TV), Preise, Personal, eigener Radiosender | [`anmacha-markthalle/`](anmacha-markthalle/) |
| Urwaldlager – die große Wildnis-Show in 3D: begehbares Dschungelcamp (Holz, Wasser, Feuer, Kochen, Schlafen), Mitcamper mit eigenem Tagesablauf und Beziehungen, 18 spielbare 3D-Prüfungen plus dreiteiliges Finale, Zwischensequenzen, transparent simuliertes Publikum oder Live-Abstimmung im TikTok-Chat, ganze Staffel mit Ausscheidungen, Speichern & Weiterspielen (Three.js lokal eingebunden, Sounds im Browser erzeugt, PC & Handy) | [`anmacha-urwaldlager/`](anmacha-urwaldlager/) |
| AnMaCha Gesucht & Gefunden – Ratestudio mit 4 Spielarten (Three.js, Sounds werden im Browser erzeugt) | [`anmacha-gesucht/`](anmacha-gesucht/) |
| Wortspiele – vier Wortspiele in einem Spiel mit Startmenü (jedes Spiel unverändert in einem Unterordner, eigener Spielstand je Spiel): **Wortfunk** (wortspiele/wortfunk/) – Das Wortlegespiel: Wörter legen wie im Kreuzworträtsel auf einem 15×15-Brett mit Bonusfeldern, fast 400.000 deutsche Wortformen (LanguageTool, CC BY-SA 4.0), Joker, Tauschen, +50 für alle 7 Steine; 2–4 Spieler gegen den Computer (3 Stufen, Leicht/Mittel mit bekannten Wörtern), an einem Gerät oder 🌐 online mit TV-Tisch und Handys (jedes Handy zeigt nur die eigenen Steine); Touch, Maus, Tastatur, Gamecontroller, Offline-PWA (reines HTML/CSS/JS, Wörterbuch als 470-KB-Wortgraph; Tests: `node --test wortspiele/wortfunk/tests/*.test.js`) · **Wortgitter** (wortspiele/wortgitter/) – Wörter wischen: benachbarte Buchstaben zu Wörtern verbinden, 4×4 Leicht, 5×5 Mittel, 6×6 Schwer, Zeitlimit oder Zen, Tagesgitter, Auswertung mit allen verpassten Wörtern; 🌐 online mit TV und Handys im selben Gitter (doppelt gefundene Wörter zählen nicht, Computer-Mitspieler); Touch, Maus, Tastatur, Gamecontroller, Offline-PWA (reines HTML/CSS/JS, nutzt das Wörterbuch von Wortfunk; Tests: `node --test wortspiele/wortgitter/tests/*.test.js`) · **Stadt Land Plus** (wortspiele/stadt-land-plus/) – Stadt, Land und dein Thema: Stadt-Land-Fluss (Three.js-Buchstabentrommel, 3D-Globus) mit frei wählbarem dritten Thema (14 Wortlisten oder eigene Kategorie) und bis zu 3 Extra-Spalten; Wissensdatenbank `js/db/` (250 Länder aus world-countries, 33.500 Städte aus all-the-cities + alle deutschen Gemeinden, ~330 Flüsse, Wortlisten; Generator `stadt-land-plus/tools/build-db.cjs`), schlaue Prüfung (Umlaute, Artikel, weibliche Formen, Mehrzahl, Tippfehler inkl. Vertauschung, zusammengesetzte Wörter), Infos mit Globus, Nachschlagen; Prüfung automatisch/Abstimmung/Moderator; STOPP-Taste, Punkte 20/10/5; Solo gegen bis zu 5 Computer in 3 Stärken; 🌐 Online & Handys (Fernseher + bis zu 12 Handys, Moderator am Fernseher oder Handy); Tastatur, Touch, Controller mit Bildschirmtastatur · **Funkgalgen** (wortspiele/funkgalgen/) – Rette den Moderator! Modernes Galgenmännchen in 3D (Three.js): Moderator auf einem Lautsprecher-Turm über einer Riesen-Torte; Solo-Serie mit 9 Kategorien oder Wortfunk-Wörterbuch, Tageswort zum Teilen, Duell an einem Gerät, 🌐 online (Handys raten um die Wette, TV-Link `?tv`); Tastatur, Touch, Controller, Radio | [`wortspiele/`](wortspiele/) |
| Saftblitz – Schneide, was fliegt! Frucht-Schneidespiel (Canvas 2D, eigene Fruchtgrafiken): Klassik (3 Leben, Bomben, Herzfrüchte), Arcade (60 s, Power-Früchte Frost/Rausch/Doppelt, kritische Treffer, Gold-Kokosnuss mit AnMaCha-Logo), Zen, Radio-Rhythmus (im Browser erzeugter Beat, Schnitte im Takt) und 2 Spieler mit geteiltem Bildschirm; Combos, 6 Klingen, 4 Schauplätze, 18 Erfolge; Touch, Maus, Tastatur, Gamecontroller (eigene Stick-Steuerung, Menüs über gamepad.js), Offline-PWA (Tests: `node --test saftblitz/tests/*.test.js`) | [`saftblitz/`](saftblitz/) |
| Funkmaler – Malen & Raten: Partyspiel für 2–8, Fernseher/PC zeigt QR-Code, Zeichnung live, Hinweise und Punkte; Maler malt auf dem Handy (Farben, Stiftgrößen, Radierer, Rückgängig), alle anderen raten auf ihrem Handy (knapp-daneben-Hinweis nur privat); Beitreten per `?join=CODE`, TV-Link `?tv`, Verbindung über `cloud/fire-peer.js`, Handys verbinden sich nach Aussetzern selbst wieder; rund 480 Begriffe in 3 Stufen, Galerie, Modus „Ein Gerät“ (reines HTML/CSS/JS; Tests: `node --test funkmaler/tests/*.test.js`, Browser-Test mit TV + 3 Handys: `funkmaler/tests/e2e.mjs`) | [`funkmaler/`](funkmaler/) |
| Funk-Minigolf 3D – Die Radioportal-Tour: 18 Bahnen (Three.js) quer durch das RicoReWi × AnMaCha Radioportal mit Senderlogos, Sendeplan, Voting, Sleep-Timer und Funkturm; echte Minigolf-Hindernisse (Looping, Windmühle, Vulkan, Doppelwelle, Tor, Netz, Blitz, Plattenteller) plus Sand, Eis, Wasser und Portale; Radio mit Senderwahl (Live-Stream läuft das ganze Spiel); 1–4 Spieler an einem Gerät, Scorekarte, Rangliste; Touch, Maus, Tastatur, Gamecontroller | [`funkgolf/`](funkgolf/) |
| Tortenschlacht – Sahne für alle! Wurfspiel im Moorhuhn-Stil (Canvas 2D, eigene Cartoon-Figuren): Torte, Sahnespritze, Kirschbombe; Konditor wirft zurück; Solo mit scrollender Landschaft und Rangliste, bis zu 4 an einem Bildschirm (Maus, Tastatur, Controller) oder 🌐 online mit dem Handy als Zielgerät (TV-Link `?tv`); Radio mit Senderwahl | [`tortenschlacht/`](tortenschlacht/) |
| Frequenz-Minen 3D – Finde die Störsender! Modernes Minesweeper in 3D (Three.js) auf der Radarscheibe: Leicht/Mittel/Schwer, Tagesrätsel zum Teilen, Peiler, Peilung (Hinweis), Zahl antippen, Zoom; Ladebildschirm, Game-over-Auswertung, Rekorde, Rangliste; Maus, Touch, Tastatur, Controller, Radio | [`frequenzminen/`](frequenzminen/) |
| WUCHTKRONE – Sumo der wilden Meister (Neufassung von Sendemast-Sumo): 12 Ringer mit Spezialkräften, 12 Arenen in 6 Welten, Kampagne mit 30 Kämpfen und 6 Wächtern, Schnellkampf bis 8 Ringer mit Teams und Spezialregeln, Endlos-Ansturm, Meisterschaft, Tagesprüfung, lokal zu viert, 🌐 online mit Handys als Controller (TV-Link `?tv`), Touch, Tastatur, TV und Controller, 17 TikTok-LIVE-Aktionen; Quellcode in [`sendemast-sumo-src/`](sendemast-sumo-src/) | [`sendemast-sumo/`](sendemast-sumo/) |
| Retro Gamesuite – dreißig eigene Spiele im 16-Bit-Stil (Canvas 2D, 480×270, eigene Figuren, Level und Musik, alles im Code gezeichnet): Kupferkalle, Sturmkiel, Moorlicht, Korallenstern, Dachduell, Die letzte Stunde, Brausebande, Perlenfall, Gassenhelden, Echotiefe, Blechsturm, Schneiderlein, Wunderlampe, Tapir & Tukan, Flocke, Knopftheater, Kellerlicht, Kleckergolf, Krümelrennen, Hollerhof, Schuppenblitz, TASCHI – Die 16 Lichter (Retro-Fassung, Daten und Figuren aus `taschi/`, erzeugt mit `tools/retro-gfx/taschi.cjs`), ZOTIK – Splitter der Welten (Retro-Fassung, Figuren aus `zotik/models`, erzeugt mit `tools/retro-gfx/zotik.cjs`), Kranichflug (Polygon-Shooter), Teppichtaktik (Zugstrategie), Fell & Fäuste (Boxen), Hinterhofkörbe (Basketball), Drei im Turm (Rätsel mit drei Figuren, Prüfung `retro-suite/tests/drei-loeser.cjs`), Zackzack! (24 Blitzspiele, Prüfung `tests/zack-bots.cjs`), Fliesenzauber (Zahlenbilder, Prüfung `tests/fliesen-loeser.cjs`); Ladebildschirm, Spielregal mit Filter, Titelmenüs, Direktstart mit `?spiel=<id>` (`kalle`, `sturm`, `moor`, `koralle`, `duell`, `stunde`, `brause`, `perlen`, `gassen`, `echo`, `blech`, `schneider`, `lampe`, `tapir`, `flocke`, `theater`, `keller`, `golf`, `kruemel`, `holler`, `blitz`, `taschi`, `zotik`); Hilfen in `js/kit.js`, Hüpfspiel-Motor `js/welt.js` mit vorgerenderter Grafik aus `gfx/` (erzeugt mit `tools/retro-gfx`); Touch, Tastatur, TV, Controller | [`retro-suite/`](retro-suite/) |
| Wolkenhopser – Hopsi will nach oben! Endlos-Springspiel (Canvas 2D, eigene Figuren): Plattformarten, Federn, Trampoline, Propellermütze, Raketenrucksack, Schutzblase, Monster, schwarze Löcher, 5 Gebiete, 8 Hopsis zum Freischalten, Tagesrekord, 🌐 Online-Rennen (alle in derselben Welt); Ladebildschirm, Konsolen-Menü, Game over, Rangliste; Touch (Hälften oder Neigen), Tastatur, Controller | [`wolkenhopser/`](wolkenhopser/) |
| 2048 Deluxe – Die Zahlen-Show mit Rico: 2048 in 3D (Three.js, Toon-Look) mit Moderator Rico als Comic-Figur, der auf Züge reagiert; Klassisch 3×3–6×6 (speichert automatisch), Blitz (3 Min.), Tages-2048 zum Teilen, Zen, Antippen (zwei gleiche Zahlen antippen); Rückgängig- und Hammer-Joker; Ladebildschirm, Konsolen-Menü, Sieg- und Game-over-Bildschirm, Rekorde, Rangliste; Wischen, Tastatur, Controller | [`deluxe-2048/`](deluxe-2048/) |
| Hüpfstraße – Hüpf so weit du kannst! Endlos-Hüpfspiel im Klötzchen-Look (Three.js, eigene Figuren): Straßen, Flüsse mit Stämmen/Seerosen, Gleise mit Zug-Warnung, Funk-Drohne, Münzen, 13 Figuren (u. a. Rico, Waldläuferin mit Hund), 5 Gebiete, Tagesstrecke zum Teilen; Ladebildschirm, Konsolen-Menü, Figuren-Laden, Game over, Rekorde, Rangliste; Tippen/Wischen, Tastatur, Controller | [`huepfstrasse/`](huepfstrasse/) |
| Tausend Banner – Krieger der Drei Höfe: 3D-Schlachten-Action (Three.js r160, ohne Build) mit bis zu 300 Soldaten gleichzeitig (Instanzen mit Animationstextur), 11 Helden mit 8 Bewegungssätzen (Ketten aus Schlag/Wucht, Drachenzorn, Block, Rolle, Sprung, Reiten), 3 Feldzüge und 11 Heldenwege mit zusammen 48 Schlachten auf 10 aus Daten erzeugten Karten (Lager, Tore, Moral, Ereignisse, Offiziere), Freie Schlacht, Schlacht des Tages, Tagesaufträge, Waffenkammer mit Eigenschaften, Prüfungen „Tausend Banner“ und „Letzte Mauer“, Schmiede, 4 Schwierigkeitsgrade, online zu zweit über `cloud/fire-peer.js` (Link/Code/QR) oder geteilter Bildschirm; Rüstungen, Waffen, Pferde, Bauten, Musik und die meisten Klänge sind eigene Arbeiten; Touch, Tastatur/Maus, Fernbedienung, Controller, TikTok-Aktionen, Offline-PWA, Google-Spielstand | [`tausend-banner/`](tausend-banner/) |
| Funkflut Survivor – Überlebe die Störwelle! Action-Überlebensspiel in realistischer 3D-Grafik (Three.js, PBR-Materialien, Reflexionen, weiche Schatten, HDR-Leuchteffekt; realistische Helden aus `figuren/`, glatte Gegner und Bosse werden im Browser erzeugt, Musik und Klänge live per WebAudio): Hunderte Störwesen, Waffen schießen automatisch; 6 Waffen (Funkstrahl, Schallwelle, kreisende Platten, Blitzantenne, Bassbombe, Richtfunk-Rakete) je 6 Stufen und 9 Verstärkungen je 5 Stufen, Level-Auswahl mit Neu würfeln, Ausweichen mit Unverwundbarkeit, Elite-Gegner mit Truhen, 3 Bosse (Dröhner, Feedback-Queen, Großer Störsender), 5 Helden, 3 Bühnen, 3 Schwierigkeitsgrade, Modi Sendeschluss (10 Min.), Endlos und Tagesrunde, Studio-Ausbau mit Münzen, Rekorde; Touch-Stick, Tastatur, Gamecontroller, Sparmodus, Offline-PWA, Google-Spielstand (Tests: `node --test funk-survivor/tests/*.test.js`) | [`funk-survivor/`](funk-survivor/) |
| IDEALLINIE – Straße, Rundstrecke, Neonhafen: 3D-Rennspiel (three.js 0.188, eigener Quellcode in `ideallinie-src/`, Bau mit `node ideallinie-src/build.mjs`) mit Karriere in 6 Kapiteln, 28 Autos, 9 Strecken und offener Nachtstadt, Fahrphysik mit 120 Schritten je Sekunde, Verkehr und Polizei mit 5 Fahndungsstufen, Tuning, Lizenzen, Meisterschaften, Rivalen, Wetter und Tageszeiten, Wiederholung, Fotomodus, geteilter Bildschirm für zwei; Touch, Neigen, Tastatur, Gamecontroller, Google-Spielstand; Tests: `node ideallinie-src/test/sim.mjs`, `race.mjs`, `modi.cjs`; Quellen und Lizenzen in `ideallinie/LIZENZEN.md` | [`ideallinie/`](ideallinie/) |
| Werwolf-Nacht: Partyspiel im Scherenschnitt-Look (SVG) mit Werwölfen, Seherin, Hexe, Jäger und Leibwächter, Erzählerstimme (Browser: Männerstimme, App: Android-Stimme); Solo gegen Computer-Dorfbewohner mit Verdachts-Gedächtnis oder 🌐 Online & Handys (Fernseher = Dorf, Handys = geheime Rollen, Computer füllen auf 5–12 auf); Touch, Tastatur, Controller | [`werwolf-nacht/`](werwolf-nacht/) |
| FALL·AKTE – Das Krimi-Rätsel: Detektiv-Rätsel im Noir-Comic-Stil (SVG, kein WebGL); 6 Welten × 3 Fälle, Tagesfall, Zufallsfälle; eindeutig lösbare Fälle aus Startzahlen, Tatorte mit Lupe, Labor (Fußspur, Fingerabdruck, Code-Rad, zerrissener Brief), Verhöre mit Fragenbudget, Notizbuch, Anklage mit Beweisführung, Rang & Rangliste; Touch, Tastatur, Controller | [`fall-akte/`](fall-akte/) |
| Bowling-Bahn 3D: Bowling (Three.js) mit eigener Kugel- und Kegelphysik (Öl/Hook, Kegel-Kettenreaktionen, Rinne), echte Zählweise mit Anzeigetafel; Einzelspiel (Rangliste), Gegen CPU (3 Stärken), Party mit 2–4 Spielern (auch CPU); alle 69 EASYCLASH-Helden als Bowler (Menschen als realistische, animierte Figur); Wischen, Tastatur, Controller | [`bowling-bahn/`](bowling-bahn/) |
| Küchen-Chaos – Kochen im Team: Koch-Teamspiel (Three.js) mit Raster-Küche, Schneiden, Kochen (Topf/Pfanne), Anbrennen und Feuer, Spülen, Förderband und Eis-Boden; 6 Küchen mit Sternen; Computer-Köche planen selbst (holen, schneiden, kochen, anrichten, servieren, löschen, spülen); Solo mit Computer-Koch oder Wechseln zwischen zwei Köchen, 🌐 Online & Handys (Fernseher + bis zu 4 Köche: Handys, Controller, Tastatur, Computer füllen auf); Touch wie Kart Rush, Tastatur, Controller | [`kuechen-chaos/`](kuechen-chaos/) |
| Brainrot Parkour – Obby Assurdo: 3D-Obby (Three.js) mit 30 eigenen prozeduralen Brainrot-Figuren (`js/chars.js`, `js/chars2.js`), italienischer Sprachausgabe und Untertiteln; Weltkarte „Il Grande Viaggio“ mit 8 Welten × 4 Stationen, 🧠 Sammelgehirnen, freischaltbaren Figuren und Spuren; Streckenbau mit 25 Segmentarten (Fallen als reine Zeitfunktionen, jede Strecke im Test machbar; `js/core.js`), 3 Strecken je Welt, Tagesstrecke, Endlos; Modi Rennen, Fuga (Boss-Flucht), Pavimento Lava, Torre Infinita, Giostra Pazza, „Chi lo dice?“; 😇 Scala Paradiso: Himmelstreppe allein oder als TikTok-LIVE-Modus mit 22 Aktionen und Probelauf (`js/scala.js`, `js/scalaview.js`, `js/live.js`, `tiktok.js`); 🌐 Online-Rennen (bis 8 Geräte); eigene Himmel-/Flüssigkeits-Shader und Nachbearbeitung (`js/fx.js`) mit automatischer Grafikqualität; Tastatur/Maus, Touch, Gamepad; Tests `tests/core.test.js`, `tests/e2e.mjs`, `tests/online.mjs` | [`brainrot-parkour/`](brainrot-parkour/) |
| RADIO-BINGO – Die große Kugelshow: moderiertes 3D-Bingo (Vite + TypeScript + Three.js, Quelle in [`radio-bingo-src/`](radio-bingo-src/), Build mit `npm run build:easygames`): Studio mit gläserner Kugeltrommel (InstancedMesh), Zahlentafel, LED-Wand, Publikum, Kameraregie; Moderator Rico als freigestelltes Foto (gewölbte Fläche, Kiefer-Animation beim Sprechen); Moderation per Web Speech (alle Gerätestimmen wählbar, in den Apps Android-Sprachausgabe); 75er- und 90er-Karten, 13 Muster, Studio-Publikum (KI), Höher oder Tiefer, Jackpot; Modi Große Show, Schnell, Blitz, Klassik 90, Tages-Show; 🌐 Online & Handys über `cloud/fire-peer.js` (Gastgeber/TV prüft jeden Bingo-Ruf); Touch, Tastatur, Gamecontroller; Tests: `npx vitest run`, `node radio-bingo-src/tests/e2e.mjs` | [`radio-bingo/`](radio-bingo/) |
| Schatzfieber – Abenteuer auf der Insel der Herzen: 3D-Open-World-Abenteuer (Vite + TypeScript + Three.js, Quelle in [`schatzfieber-src/`](schatzfieber-src/), Build mit `npm run build:easygames`): prozedurale Insel (Höhenfunktion für Gelände, Kollision und Karte, Wege-Maske, Textur-Mischung), physikalischer Himmel mit Tag/Nacht, Sterne, Mond, Meer-Shader mit Uferschaum und Flachwasser, Lagune mit Wasserfall, instanzierte Palmen/Dschungel/Gras mit Wind, Städtchen (statische Meshes je Material zusammengeführt), ausbaubares Strandhaus; prozedurale Menschen ohne Low Poly (gerundete Querschnitte, Gesicht mit Lidern, neun Frisuren, Kleidung als Stoffschicht, Bade-Outfits, Code-Animation); Third-Person-Steuerung (Tastatur/Maus, Gamecontroller analog, Touch-Stick), Graben/Tauchen/Klettern, vier Rasterrätselorte (Kisten, Druckplatten, Hebel, Symbolschloss, Lianen, Altar – Lösbarkeit per Breitensuche getestet), zehn Romanzen/Freundschaften nach Orientierung, Szenen mit Kamera und Überblendung, Museum, Laden, Galerie, Enden, Speicherstand lokal + `cloud/anmacha-cloud.js`; Tests: `npx vitest run`, `node schatzfieber-src/tests/e2e.mjs` | [`schatzfieber/`](schatzfieber/) |
| KRONENSTURM – Die Weltenshow (früher „Die große Challenge-Show“): 3D-Spielshow mit bis zu 24 Kandidaten und 13 Spielen in 13 Welten. Quellen in [`challenge-show-src/`](challenge-show-src/) (three.js, `npm install`, dann `node build.mjs` für `js/game.js`, `node bake/bake.mjs` für die aus Formeln gebackenen Modelle, `python3 audio/make_audio.py` für Musik und Geräusche; Tests: `tests/core.test.mjs`, `tests/e2e.mjs`, `tests/online.mjs`). Spielregeln ohne Grafik in `src/core.js`, Welten in `src/worlds1.js` und `src/worlds2.js`; vier Grafikstufen mit Automatik; Garderobe, Level, Erfolge, Tages-Show; 🌐 Online & Handys: Gastgeber rechnet die Show, Gäste spielen am eigenen Gerät mit oder sind im Fernseher-Modus (`?tv`) nur Controller; Tastatur/Maus, Touch, Gamepad | [`challenge-show/`](challenge-show/) |
| Beat-Studio – Bau deinen Hit: Musik-Baukasten ohne Sample-Dateien (Web Audio, Klänge werden einmal synthetisiert und als Sampler gespielt); Song-Assistent für 6 Genres (Drums, Bass, Akkorde, Melodie, Arrangement), Drum-Computer, Tonleiter-Raster für Bass/Melodie, Akkord-Vorlagen, Gesang per MediaRecorder (IndexedDB) mit Effekten, Mischpult, Rückgängig; Recording-Suite (`js/recorder.js`, Kern `js/rec-core.js`): Mehrspur-Aufnahme per AudioWorklet mit Takes/Comping, Punch-In, Schleife, Audio-Import, Instrumentspuren (Klavier, Tastatur, Web MIDI, MIDI-Datei), Kanalzug je Spur (EQ, De-Esser, Kompressor, Sättigung, Doppler, Gate, Autotune, Hall/Echo), Teleprompter, Coach, Stimmgerät, Latenz-Messung, Mastering (LUFS/Limiter); Export über OfflineAudioContext (abschnittsweise mit suspend/resume) als WAV, Einzelspuren, MIDI (Format 1) und Projektdatei; Radio-Jury mit 8 Kriterien; Tastatur/Maus, Touch, Gamepad | [`beat-studio/`](beat-studio/) |
| Sonnenhof – Garten & Bauernhof: Hof-Simulation auf Canvas (`js/render.js`: Gras je Jahreszeit vorgezeichnet, Pflanzen in 4 Wachstumsstufen, Gebäude, Ställe, Tag/Nacht, Regen/Gewitter/Schnee, Kamera mit Ziehen/Zoom), Spielkern in Node testbar (`js/core.js`): 13 Pflanzen mit Lieblingsjahreszeiten, Wasser je Wachstumsstufe, Dünger, 5 Tierarten mit Futter, 6 Werkstätten mit Rezepten, Markt mit Saisonpreisen, Bestellungen, Level, Erfolge, Hofwert; Wachstum in echter Zeit auch ohne Spielen; Tastatur/Maus, Touch (Wischen über Felder), Gamepad | [`sonnenhof/`](sonnenhof/) |
| Klavierlicht – Klavier spielen (Piano-Tiles- und Magic-Piano-Art): Spielmodi Klassisch (Kacheln, 3 Herzen, lange Kacheln halten, wischen), Magie (Lichter), Kronen-Runden, Doppel-/Wisch-/Goldkacheln, Herausforderungen, 🌐 Online-Battle und Duett mit zwei Geräten (`cloud/fire-peer.js`), Turnier der Woche, Klavier lernen (Lernpfad `js/lessons.js`, Notenzeile `js/staff.js`, beide Hände, Fehlerstellen), Freies Klavier (Aufnahme + Link, Klangfarben, Rhythmus, Begleitautomatik), eigene MIDI-Dateien (`js/midi.js`), Diamanten/Shop (Designs, Effekte, Klänge, Hilfsmittel, 20 neue Lieder mit `gems` im Archiv)/Aufgaben/Erfolge (`js/meta.js`), Ranglisten für Angemeldete, Endlos, Üben (Tempo), Tages-Challenge, Zuhören; Leicht/Mittel/Schwer mit Sternen und Kronen. Klang ohne Samples und ohne Rauschen, ein Oszillator je Ton – sparsam fürs Handy (`js/piano.js`). 123 gemeinfreie Lieder mit Rechte-Angabe: 10 im Spiel (`js/songs.js`), 113 im Online-Archiv `archiv/` (nicht in den Apps) – gebaut mit `tools/build-archive.cjs` aus `tools/archiv-quelle.js` und `tools/corpus-to-chart.py` (music21-Korpus: Bach-Choräle mit Originalsatz, Klassik, Volksweisen aus Ryan's/O'Neill's/Aird's) | [`klavierlicht/`](klavierlicht/) |
| Groove Arena – Tanz mit!: Tanzspiel mit 3D-Bühne (Three.js lokal, sechs Welten, `js/*3d.js`), zwölf eigenen WebAudio-Songs (`js/tracks.js`), Kult-Tänzen (`js/dances.js`), Songs von RicoReWi Musik & Media (`music/`, `js/songs.js`, einbauen mit `tools/make-groove-songs.py`), Party-Regeln, Workout, Mix, Level und Abzeichen (`js/modes.js`, in Node testbar), TV-Modus mit Handy als Controller, Kamera und Fernbedienung; Bilder der Oberfläche aus `tools/make-groove-covers.cjs`; YouTube (offizielle IFrame-API, youtube-nocookie); Songsuche ohne API-Schlüssel über iTunes, Videos über Piped/Invidious (mehrere Server, der schnellste gewinnt), Songaufbau aus lrclib-Zeitstempeln; `js/core.js` (in Node testbar): Skelett mit Vorwärtskinematik, Arm-Muster × Schritte × Signatur-Moves je Stil, Choreograf je Song (ganze Länge, Refrain-Wiederholung, Gold-Moves), Posenvergleich, Handy-Bewegung, Rhythmus, Takt-Erkennung (Mikrofon-Onsets, Mitklopfen); Kamera mit MediaPipe Pose lite aus `vendor/mediapipe-pose/` (lokal, kein Upload); echte 3D-Tänzer aus `figuren/` (Rico, Zotik u. a.) + Charakter-Editor, Piktogramme, Song-eigene Moves je Song und Modus; 📻 Radio: laut.fm-Streams der RicoReWi-Sender (Takt aus dem Stream per CORS-Analyse, Titelwechsel über `current_song` → neue Choreo); 👀 Nur tanzen ohne Wertung; Quellenangabe (YouTube-Kanal + Link, laut.fm, iTunes, LRCLIB) überall; 🌐 Online & Handys: Gastgeber schickt Song/Takt/Zeit, jedes Gerät bewertet selbst | [`groove-arena/`](groove-arena/) |
| Konfetti-Party – Knallbonbons in der Arena: Arena-Partyspiel (Three.js) im Stil klassischer Bomben-Arenen, aber mit Knallbonbons und Konfetti: Kartons, Extras (Bonbons, Reichweite, Rollschuhe, Kick, Schild, Fernzünder, Wirrwarr), Kettenreaktionen, schließende Arena; 5 Arenen, Turnier mit Pokalen, Schnelle Party; Computer-Gäste in 3 Stärken (Gefahrenkarte, Fluchtwege, Kartons, Extras, Jagd); 🌐 Online & Handys (Fernseher + bis zu 4 Gäste: Handys, Controller, Tastatur, Computer füllen auf); Touch wie Kart Rush, Tastatur, Controller | [`konfetti-party/`](konfetti-party/) |
| Darts-Arena 3D – Game On in der Neon-Kneipe: Steeldarts (Three.js) an einem Board nach Turniermaß mit Drahtspinne, Zielen per Ziehen und Wurf per Wisch (Tempo = Höhe, Richtung = Seite, zitternde Hand), Kraftbalken für Tastatur/Controller; 501/301/701 (Double-/Master-/Single-Out, Double-In, Legs, Checkout-Hilfe), Cricket (Standard, Cut-Throat, ohne Punkte), Elimination, Around the Clock, Shanghai, Killer, Halve-It, Bob’s 27, Count-Up (Rangliste), Training; 1–4 Spieler, Computer in 3 Stärken, Caller per Sprachausgabe, Rekorde; Touch, Tastatur, Controller | [`darts-arena/`](darts-arena/) |
| Funk-Billard 3D: 8-Ball-Pool (Three.js) mit eigener Kugelphysik (Banden, Taschen, Effet) in einer Neon-Funk-Lounge; Ziellinie mit Geisterkugel, Kraftbalken, Ball in der Hand, Foulregeln; Gegen CPU (3 Stärken, Rangliste), Zu zweit, 🌐 Online (zwei Geräte per Code/QR), Training; Touch, Tastatur, Controller | [`funk-billard/`](funk-billard/) |
| EASYCLASH – Kampf der Welten: 3D-Kampfspiel (Three.js r160) mit 122 Figuren, 21 Welten, freier Bewegung, Fliegen, Strahlen und Strahlenduell, Tausch, Verwandlungen, zerstörbaren Hindernissen und 360°-Kamera; Arcade mit Endgegner, 🤼 Wrestling (Griffe, Pin, Schiri, Gegenstände), Fantasy-Reise (7 Welten, Runen), Versus, Gegen CPU, Training, 🌐 Online (eigener Bildschirm oder Handy als Controller); Tastatur (2 Spieler), Controller, Touch. Werkstatt: [source/README.md](easyclash/source/README.md) | [`easyclash/`](easyclash/) |
| AnMaCha Frequenzrad – Buchstaben-Rätsel mit Glücksrad, bis zu 4 Spieler + Computer, Handy-Kopplung (reines HTML/CSS/JS, Sounds im Browser erzeugt, 150 Rätsel) | [`anmacha-frequenzrad/`](anmacha-frequenzrad/) |
| AnMaCha Preisradar – Preis-Schätzspiel mit 5 Spielarten, bis zu 4 Spieler + Computer, Handy-Kopplung (reines HTML/CSS/JS, Sounds im Browser erzeugt, 208 Produkte) | [`anmacha-preisradar/`](anmacha-preisradar/) |
| Titanparcours – 3D-Hindernis-Show im TV-Studio nach dem Vorbild der Ninja-Shows (3 Runden, 19 Hindernisarten), Duell-Rennen mit Computer-Gegnern, 🌐 Online bis 8 Leute, Chaos-Burg mit 8 freien 3D-Spielen, TikTok LIVE, Ducken/Rutschen, Konsolen-Steuerung mit Gamepad, Geist, bis zu 4 Läufer, Handys als Pads (Three.js, CC0-Texturen) | [`anmacha-funkparcours/`](anmacha-funkparcours/) |
| Funkhaus Reality – Reality-Spiel zum Mitwohnen (sechs begehbare 3D-Häuser mit armem und reichem Bereich, Supermarkt, Arena, zwölf Länder-Ausgaben, online bis 4 Menschen, TikTok LIVE) | [`FunkhausReality/`](FunkhausReality/) |
| Mach mich aus! – Funk-Dating-Show mit 20 Pulten und Lampen (3D-Studio, Kandidat oder Pult, Quiz, Talent, Joker, bis zu 4 Menschen mit Handy-Pads) | [`MachMichAus/`](MachMichAus/) |
| FABELKICK 3D – Fantasy-Fußball wie auf der Konsole: 8 Fabel-Teams mit gerigten Figuren und aufgenommenen Bewegungen, 11 gegen 11 in 3 Stadien und 4 gegen 4 auf 2 Straßenplätzen (Bande, Tricks), Fabelschüsse, Volley und Fallrückzieher, Fouls mit Karten, Abseits, Wiederholungen, Reporter, Regen, KI in 4 Stufen, Fabel-Pokal, Fabel-Liga, Elfmeterschießen, Training; Touch, Tastatur und bis zu 4 Gamecontroller, Google-Spielstand, Offline-PWA (Three.js r180 lokal; Technik und Werkzeuge in `tools/fabelkick/`, Quellen in `fabelkick/LIZENZEN.md`) | [`fabelkick/`](fabelkick/) |
| NEXORB (Ordner turbokick) – 3D-Arena-Derby mit Wagen und Energie-Orb (Bots, Splitscreen, online per QR-Code/Text-Code ohne Server; TypeScript/Three.js, eigene Physik) | [`turbokick/`](turbokick/) |
| RIFTZONE – 3D-Battle-Royale: Luftschiff, Gleiter, 14 Orte, 17 Waffen, Bauen oder ohne Bauen, Fahrzeuge, Wächter, Rangliste, Riftpass, offene **Live-Insel** für alle, die gerade spielen; Solo/Duo/Squad offline gegen bis zu 99 Bots oder online ohne Server (ein Gerät eröffnet einen Raum, Freunde treten per Code bei, Vermittlung über Firebase) bzw. mit eigenem Server (Gruppen, öffentliche und private Lobbys). TypeScript, Three.js, WebSocket/WebRTC; Quelltext und Server in [`riftzone/`](riftzone/), gebautes Spiel in `riftzone/app/` | [`riftzone/`](riftzone/) |
| PARTYVERSE – Brettspiel-Party in 3D mit 6 Welten, 27 Minispielen, 8 Figuren, Gefährten, Bosskampf und Bonuskronen; gegen Computergegner, bis zu viert an einem Gerät oder 🌐 online mit Handys und TV per Link/Code/QR über Firebase (TypeScript/Three.js) | [`partyverse/`](partyverse/) |
| AnMaCha Hörerwahl – das große Umfrage-Duell (reines HTML/CSS/JS, Sounds werden im Browser erzeugt, 120 Fragen) | [`anmacha-hoererwahl/`](anmacha-hoererwahl/) |
| AnMaCha Showdown – Mikro-Duell mit 8 Mini-Spielen (Three.js, Sounds werden im Browser erzeugt) | [`anmacha-showdown/`](anmacha-showdown/) |
| Spielesammlung 3D – Brettspiele, Kartenspiele und Mahjong in einem Spiel (Menü in `spielesammlung/`, jeder Bereich in einem Unterordner mit eigenem Spielstand): **Brettspiele** – Rausschmeißer (Laufspiel), Würfelfieber (5-Würfel-Spiel), Schach, Leiterspiel, Vier in einer Reihe, Dame, Mühle (Three.js, Sounds werden im Browser erzeugt) · **Kartensammlung** (`spielesammlung/kartensammlung/`) – 12 Kartenspiele am 3D-Tavernentisch mit echten KayKit-Figuren (CC0) und Anleitung im Spiel: Stapelrausch, Farbflash, Phasenjagd, Mau-Mau, Schwimmen (31), Kartendomino, Siebzehn und Vier, Schwarzer Peter, Paare-Memo sowie Solitär (Patience, Spider, FreeCell in `solitaer/`); Konsolen-Menüs, vollständig mit Touch, Tastatur oder Controller (PlayStation-/Switch-/Xbox-Tastenbilder), Schnellstart, Turnier, gegen Computer, lokal, online per Code/QR oder als TV-Tisch mit Handys (Three.js, PeerJS; Tests: `node tools/test-kartensammlung.cjs`, `node --test spielesammlung/kartensammlung/solitaer/tests/*.test.js`) · **Mahjong 3D – Jadepalast** (`spielesammlung/mahjong/`) – Mahjong Solitaire in echtem 3D: Reise mit 48 Leveln in 8 Welten (bis zu 3 Sterne), 29 Layouts inkl. klassischer Schildkröte, Tagesrätsel mit Serie, Zeitjagd, Zen-Modus; immer lösbar gemischt, Tipp, unbegrenztes Rückgängig, Mischen, Kombos, 26 Erfolge, zwei Steinbild-Stile (auch ohne chinesische Schrift); Touch mit Zoom, Maus, Tastatur, Gamecontroller, Google-Spielstand, Offline-PWA (Three.js, nur bei Änderungen gerendert, Steinbilder und Klänge im Browser erzeugt; Tests: `node --test spielesammlung/mahjong/tests/*.test.js`) | [`spielesammlung/`](spielesammlung/) |
| KLOTZFUNK 3D – Voxel-Sandbox: prozedurale Welt, Abbauen/Setzen, Hotbar, Inventar, Radio-Logo-Blöcke, Spezial-Blöcke (Feder, Turbo, Aufwind, Radio-Beats, Regenbogen, Neon), Seilhaken, Gleiten, Minikarte, Tag/Nacht, 3 Speicherplätze, Touch-Steuerung (Three.js + Vite; Quelltext in [`anmacha-klotzfunk-src/`](anmacha-klotzfunk-src/), gebautes Ergebnis eingecheckt) | [`anmacha-klotzfunk/`](anmacha-klotzfunk/) |
| Bunte Insel – Kinderspiel mit offener Welt: laufen, 10 Fahrzeuge inkl. Hubschrauber, Boot & Zug-Simulation, Piratenschiff, Schießbude (nur Attrappen), Mitspielen per Code/QR, 11 Mini-Spiele, 3 Spielstände, Kinder-Extras (Fotos, Musik, Malen), Garten, Bauernhof, Freibad, Vorlesen, Spielzeugladen, Bauen wie bei den Sims, Spaß-Aktionen (Three.js, Touch mit festem Joystick & Tastatur, Sounds werden im Browser erzeugt) | [`bunte-insel/`](bunte-insel/) |
| Wolkenpiraten – Insel-Abenteuer über den Wolken mit Schatzwalze: 30 schwebende Inseln aufbauen, Sturmwolken mit Treffsicher-Ring, Schatzsuche und Tagesrad gegen 16 Computer-Inseln, 240 Karten, 12 Begleiter, 8 Minispiele, Story mit 60 Aufgaben; 🌐 online in privaten Räumen per Code/QR (2D-Canvas-Grafik, PeerJS über Firebase, kein Echtgeld). Optionaler Server für Online-Konto, Ranglisten und Teams: [`spinwelten-backend/`](spinwelten-backend/) | [`spinwelten/`](spinwelten/) |

## Als App installieren (PWA)

Jedes Spiel lässt sich zusätzlich zur Einbindung über seinen **Direktlink** auf dem Handy als App installieren (Chrome/Android: Hinweis „📲 Als App installieren“ oder Menü ▸ „App installieren“; iPhone: Teilen ▸ „Zum Home-Bildschirm“). Die App startet im Vollbild, läuft nach dem ersten Spielen auch offline und **aktualisiert sich automatisch** (Service Worker: Netz zuerst, bei Ausfall der Cache). Erzeugt von `tools/make-pwa.py` (siehe „Neues Spiel hinzufügen“); PRISMRUSH und Wobbel bringen eine eigene PWA mit.

## Einbinden – alle Optionen im Überblick

Ausführlich mit Generator: [`einbinden.html`](https://ricorewioriginal-collab.github.io/easygames/einbinden.html).

| Option | Wofür | Code |
|---|---|---|
| Direktlink | ein Spiel als ganze Seite (am robustesten) | `https://…/easygames/<spiel>/` |
| iframe / `easygames.js` | ein Spiel auf deiner Seite, Vollbild-Knopf | `<div data-easygames="snake">` |
| **Spiele-Hub** (neu) | eigene Spieleseite in deinem Design, ohne iframe, mit Echtzeit | `<div data-anmacha-hub>` + `hub/anmacha-hub.js` |
| **Login & Konto** (neu) | Google-Login im Kopf deiner Seite, gekoppelt mit allen Spielen | `AnMaChaAccount.mount('#konto')` |
| Ranglisten, Erfolge, Konto, Profil, Chat | easygames-Seiten einbetten | `data-easygames="ranglisten"` u. a. |
| Bibliothek | die komplette easygames-Übersicht als iframe (sieht wie easygames aus) | `?embed=1` |

**Spiele-Hub:** `AnMaChaHub.mount('#ziel', { theme: { accent, accent2, card, text, muted, radius, line } })` – Farben/Schrift kommen von deiner Seite (`--egh-*`), Suche, Kategorien, Favoriten, „Weiterspielen“, Spiel des Tages. Neue Spiele erscheinen ohne Neuladen (Versionsprüfung alle 60 s); Favoriten gleichen sich mit dem Konto ab.

## Anmeldung & Konto (Kurzfassung)

- **Ein Google-Login für alles:** `cloud/anmacha-account.js` (Knopf + Menü), Token im Browser (`anmacha-rating-token`), gültig für Spielstände, Favoriten, Bewertungen und Kommentare.
- **Spielstände liegen auf dem eigenen Server** (`ricorewi-radio.de/cms/api.php`, `saves_*`), nicht mehr in Firestore. Fremde Seiten melden sich über das Fenster `ricorewi-radio.de/anmelden.html` an (nichts bei Google einzutragen), `easygames.js` reicht das Konto an alle eingebetteten Spiele weiter.
- **Firebase** bleibt für Google-Auth der Spiele, Ranglisten, Erfolge, Profil/Freunde, Chat, Online-Mehrspieler und die App-Kopplung. Details: [`cloud/README.md`](cloud/README.md) und die README von ricorewi-radio.
- Tests: `node tools/test-account.cjs`, `test-hub.cjs`, `test-cloud-calls.cjs`, `test-konto.cjs`.

## Online-Kopplung über Firebase

Alle Spiele mit Handy-Kopplung oder Online-Modus (Code/QR) verbinden sich über Firebase wie RicoPoly: `cloud/fire-peer.js` ersetzt `window.Peer` durch eine PeerJS-kompatible Klasse, Firebase vermittelt nur den Verbindungsaufbau, gespielt wird direkt zwischen den Geräten. Fällt Firebase aus, läuft alles automatisch über PeerJS weiter. Neue Spiele mit PeerJS binden `<script src="../cloud/fire-peer.js"></script>` vor ihrem Spielcode ein.

**Mehrspieler-Regel:** Einladungs-, Beitritts- und TV-Links zeigen immer auf die easygames-Homepage (`https://ricorewioriginal-collab.github.io/easygames/…`), nie auf die lokale App-Adresse – so funktionieren sie auf jeder Plattform. Umgesetzt in `cloud/fire-peer.js` (`EasyGamesLink.share()`), `device.js` und `gamekit.js`; alle Regeln stehen in [`CLAUDE.md`](CLAUDE.md#mehrspieler-regeln-fest-gelten-für-alle-spiele). Jedes Online-Spiel zeigt die Möglichkeit im Hauptmenü mit 🌐 „Online“. Details, Verbrauch und die einmalige Freischaltung in der Firebase-Konsole: [`cloud/README.md`](cloud/README.md#online-kopplung-aller-spiele-über-firebase-cloudfire-peerjs).

## Gamecontroller

Alle Spiele lassen sich mit einem Gamecontroller (Xbox, PlayStation, 8BitDo …, per USB oder Bluetooth) spielen.

- **Eigene Controller-Steuerung** haben Flattersturm, Radio Maze, Kart Rush, Klotzfunk, Quest RPG, Bunte Insel 1 und 2, Riftzone, Taschi, NEXORB, FABELKICK, Titanparcours, Funkblasen und AnMaCha Casino.
- **Alle anderen Spiele** binden `gamepad.js` aus dem Hauptordner ein (`<script src="../gamepad.js" data-pad="…" defer></script>`). Die Datei übersetzt den Controller in das, was das Spiel schon kann:
  - Steuerkreuz und linker Stick = Pfeiltasten, **A** = Enter, **B** = Esc, **X** = Leertaste, **Y** = E, **LB/RB** = Q/E, **Start** = P, **Select** = M – pro Spiel angepasst im Attribut `data-pad` (z. B. `a=Space/Enter` = Leertaste, und nur wenn das Spiel sie nicht nutzt, Enter; `ls=wasd`; `y=-` = nichts).
  - In Menüs, die nicht auf Pfeiltasten reagieren, springt das Steuerkreuz von Knopf zu Knopf (gelber Rahmen), **A** drückt ihn.
  - **Rechter Stick** = Mauszeiger, **A** klickt (halten = ziehen), z. B. für Koffer, Spielbretter und Türme.
  - Ohne Controller läuft nichts mit. Spiele mit eigener Controller-Steuerung binden die Datei mit `data-pad="info"` ein: keine Tasten-Nachahmung, aber Standard-Layout für jeden Controller, Belegungs-Übersicht, Hilfe in Fenstern und **Select halten** = Bildschirm-Knöpfe.
- **Texteingaben:** Bildschirm-Tastatur öffnet sich von selbst, sobald ein Textfeld erscheint oder gewählt wird.
- **Was jedes neue Spiel braucht** (Controller, PC/Browser, TV, Handy, Windows-App, RicoReWi Radio App): [NEUE-SPIELE.md](NEUE-SPIELE.md).
- **Neue Spiele direkt multiplattformfähig bauen:** von Anfang an für Handy (Touch), PC (Maus/Tastatur), TV (Fernbedienung) und Gamecontroller, mit **einem** Bedienkonzept für alle Geräte (z. B. Kommandomenü wie bei Kingdom Hearts statt getrennter Knöpfe je Gerät) – Details in [NEUE-SPIELE.md](NEUE-SPIELE.md).

Für EmulationStation siehe [unten](#emulationstation-es-de-retropie-batocera): das Startskript öffnet den Browser so, dass auch der Ton ohne Klick startet (Browser zählen Controller-Tasten nicht als „Nutzer-Klick“).

## Gemeinsame Figuren (figuren/)

Realistische, animierte 3D-Menschen für alle Spiele: zwei CC0-Grundkörper mit 22 Bewegungen, Kleidung, Hautton, Frisuren und Hüte entstehen zur Laufzeit.
Einbinden: `../vendor/three-r128-gltfloader.js` und `../figuren/figuren.js` laden, dann `EasyFiguren.create({ THREE, base: '../figuren/' }).make(look)`.
`fromRoster()` macht die Figuren aus `figuren/roster.js` (69 Figuren aus 18 Spielen) überall spielbar. Details: [figuren/README.md](figuren/README.md). Genutzt von: Titanparcours, Bowling-Bahn 3D (menschliche Bowler).

## Spieleliste, Vollbild und Teilen

Die Seite zeigt alle Spiele als App-Kacheln. Ein Klick öffnet das Spiel in einem App-Fenster, oben gibt es
◀ ▶ (nächstes/voriges Spiel), **⛶ Vollbild** (echtes Browser-Vollbild; wo das nicht geht, z. B. iPhone, öffnet sich das Spiel als ganze Seite)
und **⤴ Teilen**. Dort stehen für jedes Spiel der **direkte Link** und der **iframe-Code** zum Kopieren (bzw. das Teilen-Menü des Handys).

- Direktlink zu einem Spiel: `https://ricorewioriginal-collab.github.io/easygames/anmacha-flipper/`
- Spieleliste mit sofort geöffnetem Spiel: `https://ricorewioriginal-collab.github.io/easygames/#anmacha-flipper`
- Spiel einbetten:

```html
<iframe src="https://ricorewioriginal-collab.github.io/easygames/funkrenner/" title="Funkrenner"
  allow="fullscreen; autoplay" loading="lazy"
  style="width:100%;max-width:960px;aspect-ratio:16/10;border:0;border-radius:12px"></iframe>
```

- Komplette Bibliothek einbetten (Kacheln zum Einbetten, auch über den Knopf „Alle Spiele einbetten“ erreichbar):

```html
<iframe src="https://ricorewioriginal-collab.github.io/easygames/?embed=1" title="easygames"
  allow="fullscreen; autoplay" loading="lazy"
  style="width:100%;max-width:960px;aspect-ratio:16/10;border:0;border-radius:12px"></iframe>
```

- **Ranglisten und Erfolge einbetten** (eigene Seite oder App; Generator und alle Varianten in `einbinden.html`, Abschnitt 5b):

```html
<script src="https://ricorewioriginal-collab.github.io/easygames/easygames.js"></script>
<button data-easygames="ranglisten" data-mode="overlay">🏆 Ranglisten</button>
<button data-easygames="erfolge" data-mode="overlay">🏅 Erfolge</button>
<!-- oder eingebettet: <div data-easygames="ranglisten" data-game="anmacha-snake"></div>  /  <div data-easygames="erfolge"></div> -->
<!-- das komplette Spieleportal (Karussell, Sammlungen, Reihen, Favoriten, Suche), immer aktuell: -->
<div data-easygames="portal" data-height="90vh"></div>   <!-- oder EasyGames.portal('#spiele', { height: '90vh' }) -->
<!-- oder iframe: …/easygames/ranglisten.html?embed=1[&game=<id>]   …/easygames/erfolge.html?embed=1 -->
```

- Aus einem eingebetteten Spiel führt „← Alle Spiele“ automatisch zurück zur Seite des Gastgebers (schließt das Overlay, `easygames:close`).

## Android-App (nativ, Spiele einzeln laden, Sync über GitHub)

Native App (Kotlin, Jetpack Compose) wie ein kleiner Spiele-Client, Quellen in `android/`: Bibliothek mit Kategorien, Suche, Weiterspielen und Spielzeit, Community (Konto, Freunde, Erfolge, Ranglisten, Chat), Anleitungen nativ. Jedes Spiel wird einzeln geladen und läuft danach offline; neue Spiele und Updates holt die App selbst von GitHub (Hinweis und Benachrichtigung, Updates automatisch) – ohne neues APK. Online und Mehrspieler über `cloud/fire-peer.js` und easygames-Links; Impressum und Datenschutz auf ricorewi.de.

- Dateiliste mit Prüfsummen: `sync/manifest.json`, Spielekatalog mit Handbuch: `sync/catalog.json` (erzeugt von `node tools/build-sync.js`)
- Bibliotheken für Offline: `vendor/` (`node tools/fetch-vendor.js`), Zuordnung `vendor/map.json`; Prüfung aller Spiele: `node tools/offline-audit.js`
- Server (Timer, Manifest-Push, APK-Bau): `android/server/` und `android/README.md`

## Windows-App (Spiele-Client wie Steam)

Eigener Client mit Bibliothek: jedes Spiel einzeln installieren, Updates und neue Spiele kommen automatisch, installierte Spiele laufen offline, Online/Mehrspieler über `cloud/fire-peer.js` wie überall. **Komplett über GitHub, ohne eigenen Server:** Spiele kommen wie bei der Android-App aus `sync/manifest.json` + `sync/catalog.json` (CDN-Bibliotheken aus `vendor/`), die App selbst baut der Workflow `.github/workflows/windows.yml` und legt sie ins Release `windows` (dort holt sie sich auch ihre Updates). Quellen: `windows/`, Tests: `windows/tests/` (`StoreTest`, `games-offline.cjs`). Download: [Installer](https://github.com/ricorewioriginal-collab/easygames/releases/download/windows/easygames-Setup-x64.exe) · [Portable](https://github.com/ricorewioriginal-collab/easygames/releases/download/windows/easygames-Portable-x64.exe).

## TikTok LIVE steuert das Spiel

Kommentare, Geschenke, Likes, Follows, Teilen und Abos steuern jedes Spiel über einen virtuellen Controller (`gamepad.js`), frei belegbar für alle Spiele oder je Spiel. Dazu Streiche und Effekte für alle Spiele (Steuerung vertauscht/weg, Bombe, die der Chat entschärft, Zeitlupe, Nebel, Fake-Absturz …), Highlights einzelner Spiele (`window.EasyGamesStream`), alle TikTok-Geschenke zum Antippen, Top-Fans und ein eigener Stream-Spielstand (echte und Cloud-Spielstände bleiben unberührt).

- **Windows-App:** „🎁 TikTok LIVE“ – Steuerung und Brücke sind in der App enthalten und werden online aktualisiert; Spielfenster in OBS/TikTok LIVE Studio aufnehmen.
- **Browser-Overlay:** `tools/TikTok-Start.bat` (Node.js + Brücke `tools/tiktok-bridge.mjs` mit [TikTok-Live-Connector](https://github.com/zerodytrash/TikTok-Live-Connector); gleichwertig in Python: `tools/tiktok-bridge.py` mit [TikTokLive](https://github.com/isaackogan/TikTokLive), `pip install TikTokLive`; Geschenkbilder: `tiktok-gifts.json`, täglich per `tools/tiktok-gifts.mjs`; Sounds: Reiter „🔊 Sounds“ mit der Auswahl von myinstants.com – Suche, Trends, Beste, Neu, Details, Uploader/Favoriten wie [myinstants-api](https://github.com/abdipr/myinstants-api), über die Brücke abgefragt, Aktion `snd:…`, Test `tools/test-tiktok-sounds.cjs`) und `stream.html?game=<id>&tiktok=1` – `format=9x16|16x9`, `view=all|game|info|legend|feed|top` (eine oder mehrere Quellen), Einstellungen mit `&setup=1` (Reiter „📺 Overlay & Ansichten“ baut die Adresse).

Anleitung `einbinden.html#tiktok`, Test `node tools/test-stream-tiktok.cjs`.

## Telegram (Mini-App über einen kostenlosen Bot)

Alle Spiele laufen in Telegram als Mini-App – ohne eigenen Server, gehostet wie immer über GitHub Pages.

1. In Telegram **@BotFather** öffnen → `/newbot` (Name und Benutzername, z. B. `easygames_bot`).
2. `/mybots` → Bot wählen → **Bot Settings → Configure Mini App → Enable Mini App** → Adresse `https://ricorewioriginal-collab.github.io/easygames/`
   (Haupt-Mini-App: Knopf „Open“ im Bot-Profil und `t.me/<bot>?startapp`). Zusätzlich unter **Bot Settings → Menu Button** dieselbe Adresse mit dem Text „🎮 Spielen“.
3. Fertig: Spieleliste im Bot öffnen. Direkt zu einem Spiel: `https://t.me/<bot>?startapp=<spiel-id>` (z. B. `https://t.me/easygames_ricorewiBot?startapp=deluxe-2048`).
   Bot: **@easygames_ricorewiBot** (in `telegram.js`; „Spiel teilen“ in Telegram gibt diesen Startlink weiter).

`telegram.js` (nur in `index.html`) tut außerhalb von Telegram nichts. In Telegram öffnet es die Mini-App groß, sperrt das Schließen per Wischen
während des Spiels, nimmt die easygames-Farben und zeigt Telegrams Zurück-Knopf, solange ein Spiel offen ist. Test: `tools/test-telegram.cjs`.
Grenzen: Google-Anmeldung lässt Google in eingebetteten Browsern meist nicht zu (Spielen geht ohne), Gamecontroller in Telegram am Handy meist nicht.

## Xbox

Alle Spiele laufen im Microsoft Edge der Xbox (Series X|S, One): Seite öffnen, im Spiel die Menü-Taste gedrückt halten, dann steuert der Controller das Spiel (Gamepad-API, `gamepad.js`). Hinweise auf der Startseite (`index.html#xbox`) und in `einbinden.html#xbox`.

## EmulationStation (ES-DE, RetroPie, Batocera)

`tools/emulationstation.py` richtet alle Spiele in EmulationStation ein: Startskript je Spiel, Kategorie „RicoReWi easygames“, Spieleliste mit Titelbild und Beschreibung. Nur Python 3.8+ und ein Browser nötig.

```bash
# Startprogramme prüfen Python und installieren es bei Bedarf mit Rückfrage:
sh tools/install-emulationstation.sh                 # Linux, Steam Deck, RetroPie, macOS
powershell -ExecutionPolicy Bypass -File tools\install-emulationstation.ps1   # Windows
# oder direkt (Python vorhanden):
python3 tools/emulationstation.py install            # online; --mode offline mit lokaler Kopie des Repos
python3 tools/emulationstation.py install --mode sync   # eigene Offline-Kopie, neue Spiele/Updates automatisch (Standard auf Batocera)
python3 tools/emulationstation.py uninstall          # alles wieder entfernen
```

Optionen (`--only`, `--exclude`, `--tv`, `--window`, `--browser`, `--frontend`, `--roms`, `--dry-run`) und Hinweise stehen auf der Homepage unter „Einbinden & Hilfe“ → EmulationStation. Test: `python3 tools/test-emulationstation.py`. Neue Spiele aus `games.js` werden beim erneuten `install` automatisch übernommen.

**Batocera:** eigenes System „RicoReWi easygames“ (`/userdata/system/configs/emulationstation/es_systems_easygames.cfg`), alle Spiele offline aus `/userdata/system/easygames/` (über `sync/manifest.json`, nur Geändertes, mit Prüfsumme), Chromium als Flatpak, Beenden mit Select + Start. Neue Spiele und Updates holt `update` beim Hochfahren (`custom.sh`) und nebenbei beim Spielstart; die Spieleliste behält Favoriten und Spielzeiten. Anleitung: `einbinden.html#batocera`.

## Neues Spiel hinzufügen

**Pflicht-Liste zuerst lesen:** [NEUE-SPIELE.md](NEUE-SPIELE.md) – Controller, alle Geräte, Apps.


**Spielkarte (`card.png`/`card.jpg`, quadratisch 512 px):** Ohne eigenes Titelbild zeigt die App-Kachel nur ein Emoji. `node tools/make-cards.cjs <spiel-id>` erzeugt eine einheitliche Karte (Farben aus `games.js`, Titel in `CARDS`, **gezeichnetes Emblem** in `tools/card-art.cjs` – keine Screenshots, kein Emoji) als `<spiel>/card.jpg` plus ein eigenständiges Logo `<spiel>/logo.svg`; die App-Symbole danach mit `python3 tools/make-pwa.py --icons <spiel>` erneuern; dann `img: '<spiel>/card.jpg'` in `games.js` setzen und `node tools/build-sync.js` ausführen.
Alles Weitere (Kachel, Suche, Filter, Anleitung, Einbettung, Teilen, TV-Navigation) ergibt sich aus den Einträgen:

1. Eigenes Verzeichnis anlegen (`mein-spiel/index.html`). Die Vorlage `tools/spiel-vorlage/index.html` zeigt, wie ein Spiel zwischen Handy, TV und Computer unterscheidet.
2. In `games.js` im Array `GAMES` einen Eintrag ergänzen: `id` (nur A–Z, 0–9, `_`, `-`), `title`, `icon`, optional `img` (Kartenbild `mein-spiel/card.png`), `bg` (Farbverlauf), `glow`, `path: 'mein-spiel/'`, `desc`.
3. Optional Mehrspieler-Fähigkeiten eintragen, in `modes.js` oder direkt am Eintrag (`modes: { … }`):
   - `pad: true` – Handys koppeln sich per QR-Code als Controller (Adresse `…/mein-spiel/?join=CODE`)
   - `online: true` – Mehrspieler über mehrere Geräte per Code/QR
   - `multi: true` – Mehrspieler/Duell auf einem Gerät
   - `tvParam: true` (oder z. B. `'tv=1'`) – das Spiel kennt einen Parameter, der am TV direkt die Lobby mit QR-Code öffnet; die Übersicht hängt ihn am TV an
4. Anleitung und Bedienung in `guides.js` ergänzen (`anleitung`, `steuerung`, `tipps`). Ohne Eintrag zeigt die Übersicht die Kurzbeschreibung. Dazu die vollständige Spielanleitung mit Ratgeber und Lösungsbuch in `guides/<id>.json` (Format `guides/README.md`, Prüfung `node tools/check-guides.js <id>`) – erscheint auf der Startseite, unter `anleitung.html?game=<id>` und über „📖 Anleitung“ in eingebundenen Seiten.
5. `python3 tools/make-pwa.py` ausführen (Python 3 + Pillow): legt Manifest, Service Worker, Symbole (`pwa-icons/`) und den Installations-Block im `index.html` an – danach lässt sich das Spiel über den Direktlink mobil als App installieren (Vollbild, offline nach dem ersten Spielen, Updates kommen automatisch: Netz zuerst). Nach einem Vite-Build einmal erneut ausführen; `--check` prüft nur.
6. Gamecontroller: Hat das Spiel keine eigene Controller-Steuerung, `<script src="../gamepad.js" defer></script>` einbinden (siehe Abschnitt „Gamecontroller“). Optional Cloud-Speicherstand: `<script src="../cloud/anmacha-cloud.js" data-game="…" data-prefix="…" defer></script>` (siehe `cloud/README.md`).
   **Ranglisten kommen automatisch** (Ansicht zentral auf `ranglisten.html` und einbettbar per `data-easygames="ranglisten"`, nicht im Spiel): Sobald das Spiel das Cloud-Skript einbindet, bekommt es öffentliche Ranglisten (nur mit Freigabe des Spielers), sofern der Spielstand typische Felder enthält: `best`/`highscore`/`record` (Highscore), Container `best`/`records`/`scores` (Gesamtpunkte), `…time`/`lap` unter `best` (Bestzeit), `wins`, `stars`, `xp`; auch Top-10-Listen (`rank`, `hof`, `top`) werden erkannt. Für besondere Wertungen (mehrere Modi, Strecken) einen Eintrag in `REG` in `cloud/anmacha-board.js` ergänzen, ein leerer Eintrag (`'spiel': []`) schaltet die Rangliste bewusst ab (Details `cloud/README.md`).
   **Heute, Profil & Freunde:** `heute.html` (Tagesspiel für alle, Serie, Erfolg „Tagesheld“), `profil.html` (Profil, Freunde, Einladungen) – siehe `cloud/README.md`.
   **Spiele-Verwaltung (Betreiber):** `verwaltung.html` – Spiele ausblenden/Wartungshinweise, Fehlermeldungen, Chat-Moderation, Ranglisten-Pflege; im Control Center eingebettet (`cloud/README.md`).
   **Fehler melden:** Seite `bug.html` (angemeldete Spieler, Zeile „🐞 Fehler melden“ in jedem Spiel, einbettbar per `data-easygames="bug"`; Details `cloud/README.md`).
   **Chat:** Seite `chat.html` (gefilterter Chat für angemeldete Spieler, Räume, einbettbar per `data-easygames="chat"`; Regeln und Moderation siehe `cloud/README.md`).
   **Benutzerkonto:** Seite `konto.html` (einmal mit Google anmelden, gilt in allen Spielen; einbettbar per `data-easygames="konto"`, Details `cloud/README.md`).
   **Erfolge kommen automatisch** (Seite `erfolge.html`, einbettbar per `data-easygames="erfolge"`): spielübergreifend aus den Spielständen und den stillen Spielspuren, mit Google-Sicherung im eigenen Profil; eigene Erfolge der Spiele werden mitgelistet (neue Spiele: `anmacha-gameach.<id>`, siehe `cloud/README.md`) – nichts weiter zu tun (Details `cloud/README.md`).
7. `node tools/check-games.js` ausführen: prüft IDs, Pfade, Bilder, Anleitungen und Modi (Fehler stoppen, Warnungen sind Hinweise).

Bei Mehrspieler-Spielen (`pad`, `online` oder `multi`) zeigen Übersicht, Einbettung (`easygames.js`) und `EasyGamesKit.tvUrl()` automatisch den **Link für TV-Gaming**: immer die öffentliche Spielseite (bei Apps/`localhost` die Standardadresse oder `window.EASYGAMES_PUBLIC_BASE`), mit `tvParam`, falls vorhanden.

**Spiel-Vertrag, damit es überall sinnvoll läuft:** Das Spiel füllt die Seite (`100vw`/`100dvh`, kein Scrollen), funktioniert in einem iframe, auf Touch, mit Tastatur und mit Pfeiltasten/OK am TV, und behandelt `?join=CODE` (Controller) sowie, falls vorhanden, `?tv` (Gastgeber am TV). Hilfen dafür: `device.js` (Gerät erkennen) und `gamekit.js` (`EasyGamesKit.start({ controller, host, solo })`, `joinUrl()`, `fullscreenOnInput()`, `keepAwake()`, `back()`, `close()`). Details und Beispiele: `einbinden.html`.


## AnMaCha Pinball: 13 Tische, Kampagne und freies Spiel

Es gibt **13 Tische**; Tisch *n* bekommt das Logo `anmacha-flipper/logos/NN.png` (auch `.jpg` / `.jpeg`, `01` … `13`, ca. 400 × 400 px, unter 200 KB).
Fehlt ein Logo, zeigt der Tisch einen Platzhalter. Jeder Tisch hat ein eigenes Layout, eigene Farben und Spielfeld-Kunst.

- **Kampagne:** startet bei Tisch 1. Pro Tisch gibt es ein Punkteziel (1500 + 700 × Tischnummer); wer es erreicht, kommt zum nächsten Tisch. Alle 3 Tische gibt es eine Extra-Kugel. Wer Tisch 13 schafft, hat gewonnen.
- **Freies Spiel:** beliebigen Tisch wählen, 5 Kugeln, so viele Punkte wie möglich.
- **Steigende Schwierigkeit:** pro Tisch stärkere Schwerkraft, kürzere Flipper und ab Tisch 5 pendelnde „Störsender“ vor den Flippern (bis zu 3).
- Steuerung: `←`/`A`, `→`/`D` Flipper, `Leertaste` halten und loslassen startet die Kugel, `P` Pause, `R` Neustart, `M` Ton. Am Handy: LINKS / RECHTS / START halten. Bei 0 Kugeln ist das Spiel vorbei; Bestwert und Kampagnen-Fortschritt werden im Browser gespeichert.

## Haupt-Logo

Ein normales Logo (PNG mit Transparenz am besten, auch JPG, SVG oder WebP) als **`logo.png`** (bzw. `logo.jpg` / `logo.svg` …) ablegen:

- im **Hauptordner** (neben `index.html`): erscheint auf der Startseite und im Hauptmenü aller Spiele
- oder in einem **Spielordner** (z. B. `anmacha-flipper/logo.png`): gilt nur für dieses Spiel und hat Vorrang

Ein Logo im **Hauptordner** ersetzt im Hauptmenü der Spiele das Wort „AnMaCha“ (der Zusatz „FLIPPER“ bzw. „RADIO SURFER“ bleibt darunter).
Ein Logo im **Spielordner** gilt als kompletter Titel (z. B. „AnMaCha Pinball“) und ersetzt den ganzen Text-Titel; es wird größer dargestellt und am Rand weich ausgeblendet.
Tipp: Logos auf ca. 800 px Breite verkleinern (unter ca. 500 KB), dann lädt das Menü schnell.
Auf dem dunklen Hintergrund passen helle oder farbige Logos am besten. Ohne Logo-Datei bleibt der Text-Titel.

## Funkrenner: Abenteuerlauf und Blitzlauf

Zwei Laufspiele mit gemeinsamem Fortschritt (Three.js r180, offline in `funkrenner/vendor/`). Alle Figuren, Hindernisse, Bosse und Kulissen sind selbst modelliert (Formeln in `tools/funkrenner/*.py`, erzeugt `funkrenner/daten/*.bin`), Musik und Geräusche entstehen im Browser (`js/ton.js`).

- Regeln ohne Grafik: `js/kern-lauf.js`, `js/kern-blitz.js` (Bausteine der Akte: `js/blitz-bau.js`), Strecke `js/pfad.js`, Inhalte und Preise `js/inhalt.js`
- Bild: `js/szene.js` (Welten), `js/buehne.js` (Lauf), `js/figur.js` (Bewegungen), `js/halle.js` (Menü), Ablauf und Menüs `js/app.js`, Spielstand `js/stand.js` (Schlüssel `funkrenner-neu-v1`)
- Tests: `node tools/funkrenner/test-lauf.mjs` und `node tools/funkrenner/test-blitz.mjs` lassen einen Selbstläufer alle Strecken schaffen, `node tools/funkrenner/test-bedienung.cjs` prüft Tastatur, Touch und Controller im Browser
- Karte neu erzeugen: `node tools/funkrenner/make-karte.cjs`

## AnMaCha Memory: Logo-Memory mit Mischer und Duell

Gesucht werden Logo-Paare – die 13 Sender-Logos plus AnMaChaCast, SenderWelt und RicoReWi Radioportal (16 Paare). Reines HTML/CSS ohne Bibliothek, sehr ressourcenschonend, für PC und Handy.

- **Kampagne:** 10 Level (4 → 16 Paare). Ab Level 4 gibt es den **Mischer** (verdeckte Karten tauschen nach Fehlzügen die Plätze), ab Level 6 zusätzlich ein **Zeitlimit**. 1–3 Sterne nach Zügen, Fortschritt wird gespeichert.
- **Freies Spiel:** Paare (4–16), Mischer-Stufe und **Duell** für 2 Spieler an einem Gerät frei wählbar.
- **Wertung:** Combo-Multiplikator (bis x5), Zeitbonus, 3 Blicke auf alle Karten (kosten Punkte). Bestwerte lokal pro Gerät.
- **Logos:** `anmacha-memory/logos/01.png|jpg|jpeg|webp`, `02` … lückenlos nummeriert, beliebig viele – jedes weitere Logo erzeugt automatisch ein weiteres Paar. `01`–`13` sind die Sender, `14` AnMaChaCast, `15` SenderWelt, `16` RicoReWi Radioportal. Die Namen stehen im Array `NAMES` in `index.html`.
- **Titel-Logo:** `anmacha-memory/logo.png` ersetzt den Text-Titel im Menü.
- **Steuerung:** Tippen/Klicken, `P` Pause, `M` Ton.

## AnMaCha Snake 3D

- **Spiel:** Snake auf einem Neon-Brett in 3D. Gefressen werden die Sender-Logos (`logos/01..13`, `.png|.jpg|.jpeg`); alle 5 Logos gibt es ein neues Level mit eigener Farbwelt (13 Sender), schnellerem Tempo und ab Level 3 Hindernissen.
- **Modi:** Klassisch (Wand = Game Over) und Portal (Wände führen auf die Gegenseite).
- **Kameras:** Schräg 3D (feste Richtungen) und Verfolger (links/rechts relativ zur Schlange).
- **Power-ups:** Turbo, Chill (langsamer), Geist (durch Wände/Körper), Punkte ×3, Kürzer. Kombo bis ×6 bei schnell aufeinanderfolgenden Logos.
- **Steuerung:** Pfeile/WASD (Verfolger: links/rechts), Wischen oder Tippen am Handy, `P` Pause, `M` Ton, `C` Kamera.
- **Eigenes Logo:** `anmacha-snake/logo.png` ersetzt den Titel. Bestenliste (Top 10) lokal im Browser.

## AnMaCha Tower Defense

- **Spiel:** Das Große Rauschen marschiert über den Weg zu deinem Senderturm. Stelle Türme neben den Weg, baue sie bis Stufe 3 aus oder verkaufe sie. 25 Wellen mit Rauschen, Zippern, Brummern, Knistern und Boss-Wellen (10, 20, 25).
- **Türme (Sender-Logos):** YourTime-FM Allrounder, RapRadio Bass-Bombe (Fläche), SchlagerPop Frost-Pop (verlangsamt), ChartRadio Hit-Blitz (Kette), ClubRadio Club-Laser (durchschlägt), RockRadio Sniper (Reichweite), AnMaCha 24 Werbe-Einnahmen (Geld pro Welle), RicoReWi Verstärker (Schaden für Nachbartürme). Ziel pro Turm: Erster / Stärkster / Nächster.
- **Karten & Schwierigkeit:** Funkhafen, Frequenz-Spirale, Zickzack-Studio; Leicht / Normal / Schwer. Welle früh starten bringt Bonus-Geld.
- **Steuerung:** Turm unten wählen, Feld klicken (am Handy: erstes Tippen = Vorschau, zweites = bauen), Turm antippen = Ausbau/Ziel/Verkauf. Tasten: `1–8` Turm, `Leertaste` Welle, `U` Ausbau, `S` Verkauf, `F` Tempo ×2, `P` Pause, `M` Ton, `Esc` abwählen. Im Hochformat wird das Spielfeld automatisch gedreht.
- **Logos:** `anmacha-tower-defense/logos/01..13` (`.png|.jpg|.jpeg`), `anmacha-tower-defense/logo.png` ersetzt den Titel. Bestenliste (Top 10) lokal im Browser.

## AnMaCha Showdown – Das Mikro-Duell

- **Spiel:** Duell über 7 Mini-Spiele, das erste zählt 1 Punkt, das letzte 7. Wer zuerst 15 Punkte hat, gewinnt; bei Gleichstand entscheidet ein Stechen (Tipp-Fieber, 6 s). Gegner: der Moderator (Stärke Anfänger / Normal / Profi, mit Bilanz) oder ein zweiter Spieler am selben Gerät (abwechselnd).
- **Mini-Spiele (7 von 8 zufällig):** Reaktionstest, Schätzduell (näher dran gewinnt), Logo-Gedächtnis (Simon-Folge mit Sender-Logos), Tipp-Fieber, Zielscheibe, Farb-Verwirrung, Kopfrechnen, Sortier-Blitz – alle per Touch, Maus oder Tastatur.
- **Studio:** 3D-Showdown-Bühne mit Avataren (Logo-Shirts), Publikum, Werbeträgern mit allen Sender-Logos (`anmacha-showdown/logos/01..13`), Punkte-Leiste mit 15 Feldern, Jubel/Buzzer/Musik per WebAudio, optional Moderator-Stimme. Eigenes Titel-Logo: `anmacha-showdown/logo.png`.

## AnMaCha Koffer DEALER

- **Spiel:** 13 Flightcases, jeder trägt eines der 13 Sender-Logos und versteckt einen Betrag von 1 € bis 1.000.000 €. Wähle deinen eigenen Koffer, öffne reihum die anderen – nach jeder Runde macht der **Dealer** per „Funkspruch“ (ON AIR) ein Angebot: **Deal** (Geld nehmen, dein Koffer bleibt bis zum Finale zu) oder **Weiter**. Im Solo-Spiel gibt es am Ende die Tauschoption.
- **Eigene Zutat – Handeln:** Pro Angebot einmal +10 / +25 / +50 % fordern; der Dealer geht darauf ein oder zieht das Angebot zurück. Dealer-Typ: Freundlich, Normal, Gnadenlos.
- **Spielformen:** Solo, Reihum (2–4 Spieler, jeder mit eigenem Koffer, jeder entscheidet selbst über seinen Deal), Duell; Handys koppeln per Code/QR (PeerJS) – dort wählt jeder seine Koffer und entscheidet über Deal/Handeln.
- **Studio:** 3D-Funkhaus mit Koffer-Bühne, Dealer-Kanzel mit „ON AIR“, Frequenzskala als Wertetafel (rote Nadel zeigt das Angebot), LED-Wand, Publikum, Werbeträgern mit allen Logos (`anmacha-koffer-dealer/logos/01..13`) und Avataren mit Logo-Shirt. Töne (Latch, Funkgeräusch, Kasse, Jubel, Aww, Nachdenk-Musik) entstehen im Browser; optional Moderator-Stimme.
- **Steuerung:** Koffer unten antippen oder im Studio anklicken; Tasten `D` Deal, `W` Weiter, `T` Tauschen, `B` Behalten, `P` Pause, `M` Ton. Eigenes Titel-Logo: `anmacha-koffer-dealer/logo.png`.

## Machst du mich an? – Das Quiz!

- **Modi:** *Leiter* – 15 Fragen von leicht bis schwer, Gewinnleiter von 50 € bis 1.000.000 € mit Sicherheitsstufen (500 € / 16.000 €), „Ist das Ihre endgültige Antwort?“ und Aussteigen. *Quiznight* – Kategorie wählen (10 Kategorien), je 10 Fragen mit Zeitlimit und Zeitbonus; Länge der Show 1 / 3 / 5 / 10 Kategorien.
- **Joker (Leiter):** 50:50, Publikum, Telefon, Fragentausch.
- **Zeit-Modus:** Im Menü „Zeit pro Frage“ → 60 Sekunden pro Frage (Leiter und Quiznight); bei Zeitablauf zählt die Frage als falsch. Standard: Leiter ohne Zeit, Quiznight 20–25 s.
- **Ton:** Buzzer (heller Gong bei richtig, tiefer Summer bei falsch), Jubel mit Applaus, Johlen und Pfiff, Aww-Enttäuschung, Nachdenk-Melodie (Moll-Arpeggio, die mit der Fragenstufe spannender wird) – alles per WebAudio erzeugt.
- **Spielformen:** Solo, Reihum (2–4 Spieler an einem Gerät), Duell 1 gegen 1, Teams (Rot gegen Blau mit mehreren Mitspielern pro Team).
- **Handys koppeln:** „📱 Handys koppeln“ zeigt Code + QR-Code, Mitspieler öffnen den Link, geben Namen und Sender-Logo ein und antworten am eigenen Handy (PeerJS, bis 4 Spieler, Host-Gerät bleibt der Fernseher). Optional `?ph=host:port` für einen eigenen PeerServer.
- **Studio:** 3D-TV-Studio mit LED-Wand, Scheinwerfern, Publikum, Werbeträgern mit allen Sender-Logos (`anmacha-quiz/logos/01..13`) und Avataren mit Sender-Logo auf dem Shirt; Sounds, Musik und Applaus werden im Browser erzeugt, optional Moderator-Stimme (Sprachausgabe des Browsers).
- **Fragen:** `anmacha-quiz/questions.js` – ca. 600 Fragen in 10 Kategorien (Musik, TV & Film, Social Media, Wissen & Technik, Sport, Politik, Geschichte, Geografie, Natur & Tiere, Essen & Genuss), je Kategorie 5 Schwierigkeitsstufen; neue Fragen einfach eintragen. Eigenes Titel-Logo: `anmacha-quiz/logo.png`.

### Aetherion – Das Lied der Vergessenen

Aufbau, Tests, Musikerzeugung und Lizenzen: [`anmacha-quest-rpg/README.md`](anmacha-quest-rpg/README.md).

## AnMaCha Gesucht & Gefunden

- **Spiel:** Ratestudio mit vier Spielarten, 1–4 Spieler an einem Gerät. Hinter dem Vorhang wartet die Geheimnis-Karte; wer richtig liegt, öffnet ihn (Konfetti, LED-Wand, Jubel).
- **Hinweis-Raten:** 5 Hinweise nacheinander; wer früher richtig antwortet (Auswahl aus 4), bekommt mehr Punkte (5…1). Falsch = raus für die Runde.
- **Fragen-Raten:** Ja/Nein-Fragen aus einem Menü (bis 15), Lösung aus der Liste raten; Punkte = 15 − Fragen, falscher Tipp −3.
- **Gesichter-Radar:** 20 selbst gezeichnete Gesichter mit Merkmalen; allein gegen den Moderator (3 Stärken) – wer das geheime Gesicht des anderen zuerst findet, gewinnt.
- **Stirnband-Party:** Gerät an die Stirn, die Gruppe erklärt das Wort – 60 s, ✅ Richtig / ⏭ Weiter, Runden pro Spieler/Team.
- **Daten:** 174 Begriffe in 6 Themen (Tiere, Berufe, Länder, Persönlichkeiten, Gegenstände, Radio & Musik) in `anmacha-gesucht/data.js`. Sender-Logos: `anmacha-gesucht/logos/01..13`, Titel-Logo `logo.png`. Bestenliste (Top 10 je Spielart) lokal im Browser. Tasten: `M` Ton, `←/→` im Stirnband-Modus.

## Kart Rush: Weltentour

- **Spiel:** Eigenes Arcade-Kartrennen (eigene Strecken, Karts, Regeln und Musik): 8 Karts, 2/3/5 Runden. Modi: Grand Prix (15 Cups), Einzelrennen, Zeitfahren mit Geist, Freies Fahren, Battle (3 Arten, 5 Arenen), Tandem, Koop-Kart, Winzflitzer, 🌐 Online & Handys, 🎵 TikTok LIVE.
- **36 Strecken:** jede mit eigener Form, Licht, Kulissen und Musik; neu der RicoReWi-World-Cup (Sunset Drive, Regenbogenviertel, Future City).
- **34 Fahrer:** RicoReWi, das AnMaCha-Team, Bewohner aus RicoReWi World, Zotik (neu und Classic), Gefährten und Fantasiefiguren, Oma Erna und Opa Kalle. **11 Karts** mit eigenen Werten (`chars.js`).
- **Items (11):** Bass-Boost und Turbo-Trio, Bananenschale und Bananen-Trio (hinter dem Kart mitgeführt, einzeln fallen lassen), Felsbrocken und Stein-Trio (kreisen ums Kart, prallen von Wänden ab), Störsignal-Falle, zielsuchende Jingle-Rakete, Frequenz-Schild (blockt Treffer), Funk-Blitz (wirft alle vor dir aus der Bahn, nur für hintere Plätze) und Nebelbombe (Sichtblock für alle vor dir). Items hängen vom Platz ab; dazu Funken, Sterne, Explosionen und Blitze.
- **Fahren:** Gas, lenken, bremsen, **Driften** (mit Hüpfer) und Mini-/Super-/Ultra-Turbo, Boost-Felder, **Lenkhilfe** (Aus/Leicht/Stark).
- **Steuerung:** *Handy:* links Daumen ziehen = analog lenken, rechts Drift / Item / Bremse, optional Kippen. *PC:* ←/→ lenken, ↓ bremsen, Shift driften, Leertaste Item, `M` Ton, `Esc` Pause. *Gamepad* (PC oder am Handy gekoppelt): Stick/Steuerkreuz lenken, A/X/RB/RT driften, Y/LB Item, B/LT bremsen.
- **Mehrspieler (2–4):** Der große Bildschirm zeigt das Rennen im Splitscreen, die Handys koppeln per Code/QR (PeerJS) und sind Lenkrad (inkl. Figur- und Kartwahl). Am Host treten bis zu 4 Controller per Tastendruck bei (eigene Fahrer- und Kartwahl), dazu Tastatur. Bots füllen auf 8 Karts auf (3 Stärken, Gummiband).
- **Technik:** Simulation (`sim.js`) und Strecken (`track.js`) ohne Grafik-Abhängigkeit. Grafik in `anmacha-kart/gfx/` (ES-Module, three.js r160 aus `vendor/`): `ansicht.js` (Kameras, Karts, Fahrer-Animation, Splitscreen, Qualitätsstufen), `welten.js` + `wahrzeichen.js` (Licht, Boden, Pflanzen, Kulissen je Strecke), `strecke.js`, `karts.js`, `fahrer.js`, `natur.js`, `himmel.js`, `dinge.js`, `bildkette.js` (HDR, Bloom, Farbe), `lod.js`.
- **Neue Strecke:** Eintrag in `track.js` (Form, Himmel) und in `WELT` (`gfx/welten.js`), Musik in `audio.js` (`WELTMUSIK`), Vorschaubild mit `tools/kart-rush/strecken.cjs <id>`.
- **Neuer Fahrer:** Modell in `tools/kart-rush/liste.json`, dann `fahrer.cjs <id>`, Eintrag in `chars.js`, Porträt mit `bilder.cjs fahrer`.
- **Ton:** `python3 tools/kart-rush/musik.py anmacha-kart/assets/musik` (Stücke in `lieder.py`) und `toene.py anmacha-kart/assets/sfx`; `audio.js` spielt nur Dateien ab.
- **TikTok LIVE:** `anmacha-kart/tiktok.js` (25 Geschenk-Aktionen, Zuschauer als Fahrer, Chat-Lenkung, Dauer-Show, Streckenwahl).
- **Lizenzen:** `anmacha-kart/LIZENZ.md`; Logos `anmacha-kart/logos/01..13`, Titelbild mit `tools/kart-rush/karte.cjs`.

## Wobbel – Das Schiebe-Puzzle (RicoReWi)

- **Spiel:** Eigenständiges 3D-Puzzle im Sokoban-Prinzip (ohne AnMaCha-Branding): Wobbel schiebt Kisten auf Zielfelder. Fünf Welten mit neuen Elementen – Wasser (Brücken bauen), Farben und Kleckse, Eis, Schlüssel und Türen.
- **Level:** handentworfen und von einem Löser (Breitensuche) auf Lösbarkeit geprüft; 55 Level in 5 Welten, nur bestätigte Level kommen ins Spiel. Sterne nach Zügen im Vergleich zur kürzesten Lösung.
- **Steuerung:** Pfeile/WASD, Wischen oder Tippen auf ein Feld (läuft hin), Rückgängig, Neustart, Kamera drehen; Fortschritt wird gespeichert.
- Ausführliche Doku, Projektstruktur und Tests: [`wobbel/README.md`](wobbel/README.md).
## AnMaCha Gold Reels

- **Spiel:** Video-Slot mit 5 Walzen × 3 Reihen und 20 Gewinnlinien. **Nur Spielgeld** (Start 10.000, Neustart bei leerem Konto), kein echtes Glücksspiel.
- **Symbole:** Selbst gezeichnete Casino-Klassiker (Sieben, Diamant, Krone, Glocke, Kirschen, Kleeblatt, Hufeisen) plus zwei Sender-Logos, Wild und Bonus-Stern. Keine fremden Marken oder Namen.
- **Features:** Wild ersetzt alle außer Bonus, 3+ Bonus-Sterne geben 10 Freispiele mit doppeltem Gewinn (Retrigger +5), Big/Mega/Super-Mega-Win-Anzeige, Auto-Spin, Turbo, 7 Einsatzstufen, Gewinntabelle, Sounds per WebAudio.
- **Technik:** Logik in `slot.js` (ohne Grafik, Auszahlungsquote ca. 95 % simuliert), Darstellung per Canvas in `index.html`, Guthaben lokal gespeichert.

## AnMaCha Spielesammlung 3D

- **Spiele:** Rausschmeißer (Laufspiel, 2–4), Würfelfieber (5 Würfel, 1–4), Schach, Leiterspiel (2–4), Vier in einer Reihe, Dame, Mühle – alles in einer Datei, three.js wird erst beim Start eines Spiels geladen.
- **Gegner:** Jeder Platz ist Mensch oder Computer (leicht/mittel/schwer); mehrere Menschen spielen abwechselnd am selben Gerät, bei Brettspielen dreht sich die Ansicht automatisch zum Spieler am Zug.
- **Regeln:** Schach komplett (Rochade, en passant, Umwandlung, Patt/Remis), Dame mit Schlagpflicht und fliegenden Damen, Mühle mit Springen ab 3 Steinen.
- **Bedienung:** Antippen/Klicken; Wischen dreht die Ansicht, zwei Finger oder Mausrad zoomen. Es wird nur gerendert, wenn sich etwas bewegt (spart Akku).

## Marktrausch (früher AnMaCha Markthalle 24)

- **Spiel:** Supermarkt-Simulator in 3D (Ego-Ansicht mit Three.js, Vogelperspektive zum Bauen; ohne WebGL gibt es eine 2D-Notansicht). Du bestellst Ware im Großhandel (Lieferung am nächsten Morgen), räumst Kartons von der Rampe in Regale, kassierst und baust den Laden aus. Alle Marken, Waren und Namen sind selbst erfunden.
- **Umfang:** 55 Waren in 12 Warengruppen (Lizenzen), Regale, Kühlung, Tiefkühltruhen, Quengelzone, Kassen & Selbstbedienungskassen, freies Layout mit Anbau (4 Ladengrößen), Personal (Kasse, Regalauffüller, Reinigung, Wachmann, Regalbot), 10 Ausbauten, Kredit, Tagesziele, 20 Stufen, Haltbarkeit & Reduzieren, Diebe, Pfützen, Stromausfälle, Hygiene-Kontrolle.
- **Besonderheiten:** eigener Radiosender „Markt-Funk 24“ (Musikstil lockt Kundentypen, Werbespots machen Waren zum Tageshit), Preis-Duell mit dem Konkurrenten „Billigo“ (Preisradar), Kunden mit Rezept-Einkäufen (Bonus bei vollständigem Set), Stammkunden mit Namen und Treue, Laufweg-Heatmap, Wetter-Vorhersage, Wunschzettel der Kunden.
- **Marktradio:** Ein 3D-Radio im Laden spielt den Live-Stream von laut.fm (Standard: `stream.laut.fm/ricorewi`). Die Lautstärke hängt von der Entfernung zum Radio ab (E am Radio = an/aus). Weitere laut.fm-Sender lassen sich im Radio-Fenster per Sendernamen hinzufügen (wird über die laut.fm-Schnittstelle geprüft), mit Anzeige des laufenden Titels. Der Stream läuft nur, solange ein Radio im Laden steht und der Tab sichtbar ist.
- **Waren einzeln einräumen:** Kartons werden Stück für Stück ins Regal geräumt (die Stücke fliegen sichtbar ins Regal), von selbst am markierten Regal oder mit E (halten = schneller). Leere Kartons verschwinden.
- **Bestell-PC:** Ein 3D-PC im Laden (E). Großhandel mit Suche und Warengruppen, **Warenkorb**, **Lagerübersicht** (Regal, Rampe, unterwegs), Lieferungen und **Nachbestell-Regeln** (Ausbau „Nachbestell-Regeln“: Grenze und Kartonzahl je Ware, der PC bestellt jeden Morgen nach). Bestellen geht nur am PC – oder mit der Bestell-App (Ausbau).
- **Sortiment:** 98 Waren in 18 Warengruppen, neu u. a. Backwaren (Brezel, Donut, Torte …), Konserven & Gewürze, Bio & Regional, Presse & Hefte, Elektro & Technik, Spielzeug & Hobby, Garten & Heimwerken.
- **Regale:** Mini-Regal, Großes Regal (3 Felder), Wandregal, Palettenaufsteller (2×2), Kühltheke, Tiefkühlinsel, Backwaren-Theke, Zeitschriftenständer. Die **Bäckerin** backt tagsüber in der Backstation nach.
- **Kassieren:** Artikel scannen und danach bei Barzahlung das **Rückgeld** selbst herausgeben (zu viel = Verlust, zu wenig = Beschwerde, passend = Trinkgeld). Das Kassensystem (Ausbau) rechnet automatisch. Karten- und Selbstbedienungskassen zahlen ohne Rückgeld.
- **Mein Laden:** Eigener Ladenname, Slogan und Schildfarbe (am Eingang und im Laden), 6 Ausbaustufen (Kiosk bis Hypermarkt), Boden (Fliesen, Parkett, Marmor), Wandfarben, Automatik-Schiebetür und Parkplatz.
- **Jahreszeiten & Feiertage:** Alle 28 Tage wechselt die Jahreszeit (Wetter, Nachfrage, Landschaft, Schnee/Regen). Dazu Osterwoche, Grillfest, Halloween und Weihnachtszeit mit besonderer Nachfrage und 3D-Deko im Laden (Weihnachtsbaum, Kürbisse, Eier, Grill). **Tagesangebote** (🔥 −20 %, max. 2) locken Kunden an, **Mitarbeiter-Schulung** (5 Stufen) macht das Personal schneller. Familien schieben **Einkaufswagen** (teils mit Kind), auf der Straße fahren Autos und laufen Passanten. **Grafik-Stufen** (Sparsam/Normal/Schön) schonen Akku und Rechner, am Handy startet Sparsam.
- **Einfaches Einräumen:** Ein Wegweiser oben nennt immer den nächsten Schritt und markiert das Ziel im Laden (gelber Pfeil). Wer an der Warenannahme steht, holt automatisch den passenden Karton, am markierten Regal räumt er sich selbst ein (Einräum-Hilfe, im Menü abschaltbar). Auch Klick/Tippen auf Rampe, Regal oder Kasse löst die Aktion aus; Reste gehen zurück an die Warenannahme. Weiche Bewegung mit Beschleunigung, Shift = rennen, Mausziehen oder Daumen zum Umsehen, dynamischer Joystick links am Handy.
- **Ladendiebe (Cartoon-Slapstick):** Diebe rennen sichtbar mit der Beute zum Ausgang (🚨/🏃). Schubse sie mit E (💥, Sternchen, Beute fällt zurück ins Regal), halte sie fest und die Polizei holt sie am Eingang ab (Fangprämie). Wachmänner jagen Diebe selbst, Kameras markieren sie schon aus der Ferne. Entkommt einer, kostet es Ware und etwas Ruf.
- **Müll & Altkarton:** Leere Kartons bleiben in der Hand, bis du sie in den ♻️ Altpapier-Container wirfst (einfach hinlaufen). Der Container fasst 40 Kartons und wird jeden Abend gegen 5 € Gebühr geleert; ist er voll, landet der Müll auf dem Boden. Kunden lassen gelegentlich Müll fallen (🧹 aufheben).
- **Preisschilder:** Jedes Regal braucht ein Schild (E am Regal, der Einräum-Helfer steckt beim ersten Befüllen automatisch eines auf). Fehlt es, finden Kunden die Ware schwerer; ist es nach einer Preisänderung veraltet (rot) und der Kassenpreis höher, sind sie sauer.
- **Altersnachweis:** Bier, Wein (ab 16), Sekt, Likör, Korn (ab 18) – junge Kunden müssen am Band den Ausweis zeigen: Alter nachrechnen, Hologramm/Foto/Druck prüfen, Verkaufen oder Ablehnen. Verkauf an Minderjährige kostet 500 € Bußgeld und Ruf; der Alterscheck-Scanner (Ausbau) erledigt es automatisch. Neue Erfolge: Jugendschützer, Recycling-Profi.
- **Kasse & Menschen:** Artikel liegen sichtbar auf dem Band und werden einzeln gescannt (E, halten = schnell). Kunden haben Frisuren, Brillen, Bärte, Rucksäcke, Krawatten; Familien kommen teils mit Kind, das den Eltern folgt.
- **Steuerung:** PC: ins Bild klicken, Maus = umsehen, WASD laufen, E = Karton nehmen/Regal füllen, F oder Klick = Preise & Infos, V = Draufsicht, Ziffern 1–9/0 = Fenster (PC, Laden, Bauen, Preise, Personal, Radio, Ausbau, Zahlen, Ziele, Menü), H = Anleitung, O = Laden öffnen/Feierabend, P/+/− = Tempo, Esc = Fenster schließen. Handy: Joystick links, rechts ziehen = umsehen, antippen = Info, Aktionsknopf. Zeit pausiert, solange ein Fenster offen ist.
- **Bedienung für PC und Handy:** Kopfzeile in einer Zeile (am Handy kompakt mit Tempo-Knopf), unten eine Tab-Leiste (Handy: Draufsicht, Bestell-PC, Bauen, Preise und „Mehr“ als Blatt mit allen anderen Fenstern; PC: alle Fenster mit Tastenkürzel). Fenster sind am PC mittige Dialoge, am Handy Vollbild; Handy quer bekommt eine flache Leiste. Die Draufsicht dreht den Laden im Hochformat um 90°, damit er den Bildschirm füllt, und lässt sich zoomen (Mausrad, zwei Finger, ＋/－) und verschieben (ziehen). Die Anleitung hat Reiter für Schnellstart, Steuerung (passend zum Gerät), Kasse und Tipps. Google-Speichern sitzt jetzt im Menü statt als schwebender Knopf.
- **Kartenterminal:** Zahlt jemand mit Karte, tippst du den Betrag vom Kassen-Display ins Terminal (Ziffern ohne Komma, Tastatur oder Tasten). Falsch getippt = noch mal, zu langsam = genervter Kunde. Das Kassensystem (Ausbau) übernimmt es, im Menü lässt es sich abschalten.
- **Großhandel-Angebote:** Jeden Tag sind drei Waren 20–30 % günstiger („🔥 Angebote heute“ im Bestell-PC), Marktpreise zeigen ▲▼ gegenüber gestern.
- **Vorbestellungen:** Ab Tag 2 bestellen Vereine, Cafés oder Familien größere Mengen bis zum nächsten Abend. Unter „Ziele“ ausliefern (aus Regal und Rampe), das bringt mehr als der Normalpreis; verpasst kostet Ruf. Neuer Erfolg „Lieferprofi“.
- **Preise:** Karten statt breiter Tabelle (−10/−5/+5/+10, Fair, Tagesangebot je Ware), dazu „Billigo unterbieten“ für alle Waren (nie unter Einkauf).
- **Erweiterung:** Backstation (backt jeden Morgen frische Backwaren, lockt mit Duft), Lager-Regale (mehr Platz für Kartons), Online-Bewertungen mit Hype-Effekt und Influencerinnen, 15 Erfolge mit Belohnung.
- **Konsolen-Bedienung (`nav.js`):** Alle Fenster, Dialoge und Menüs sind wie an PlayStation/Switch bedienbar – ein Fokus mit Leuchtrahmen für Tastatur, Controller (über `../gamepad.js`, das die Knöpfe als Tasten schickt) und TV-Fernbedienung: Steuerkreuz/Stick/Pfeile wählen räumlich, A/Enter bestätigt, B/Esc schließt, LB/RB bzw. Q/E wechseln Reiter, rechter Stick scrollt. Unten zeigen Knopf-Hinweise die passenden Symbole (Xbox, PlayStation, Switch – Kenney Input Prompts, CC0) oder Tasten. **Befehlsmenü** (X, Tab/C oder ☰ Menü) mit allen Fenstern und Aktionen; **Baumodus** per Steuerkreuz/Stick (A setzt, RB dreht). Bargeld, Kartenterminal und Ausweis sind ebenfalls mit dem Controller bedienbar; „Neu beginnen“ fragt im Hauptmenü statt im Browser-Dialog.
- **TV-Modus:** automatisch auf Smart-TVs/TV-Boxen (`../device.js`, `?device=tv`) oder unter Optionen: größere Schrift (10-Fuß-Oberfläche), sichere Ränder gegen Overscan, Hinweise statt Touch-Knöpfen, Fernbedienungs-„Zurück“ = Esc; ⛶ Vollbild unter Optionen.
- **Freie Assets:** Kenney Input Prompts und UI Audio (CC0), Schrift Fredoka (SIL OFL, `vendor/fonts`) – Quellen in `anmacha-markthalle/CREDITS.md`.
- **Technik:** Spielkern `sim.js` (ohne Grafik, Tests: `node anmacha-markthalle/tests/sim-tests.js`), Daten `data.js`, 3D-Ansicht `view3d.js` (selbstgebaute Menschen, Regale, Kassen), Oberfläche `game.js`, Fokus & Knopf-Hinweise `nav.js`, Menü `menu.js`, Spielstand lokal im Browser (Ordner und Speicher-Schlüssel heißen weiter `anmacha-markthalle`/`amh_`, damit Links und Spielstände erhalten bleiben).

## AnMaCha Hörerwahl – Das große Umfrage-Duell

- **Prinzip:** 100 Hörer wurden befragt – an der Tafel stehen die häufigsten Antworten mit Punkten. Eigenes Design und eigene Fragen (keine Kopie einer bestimmten Fernsehshow).
- **Ablauf:** *Duell* (beide Teams nennen eine Antwort, die höhere gewinnt die Kontrolle: spielen oder weitergeben) → *Runde* (Antworten nennen, Treffer füllen die Bank, 3 Fehler ✕) → *Klauen* (der Gegner hat eine Antwort für die ganze Bank). Spätere Runden zählen ×2 bzw. ×3. Das Siegerteam spielt das **Hörer-Finale** (5 Schnellfragen in 45 s, 100 Punkte nötig).
- **Spielarten:** 2 Teams am selben Gerät oder **gegen das Funkhaus-Team** (Computergegner in drei Stufen), 3–5 Runden, optional Antwortzeit (25 s/15 s).
- **Handy-Kopplung 📱:** Der große Bildschirm zeigt QR-Code/Code (PeerJS/WebRTC); bis zu 3 Handys pro Team werden zum Antwort-Pad – wer dran ist, tippt auf dem Handy, wählt „Spielen/Weitergeben“, tippt „Weiter“ und spielt das Finale. Fällt ein Handy aus, geht es am Gastgeber weiter. Für lokale Tests: eigener PeerServer über `?ph=host:9000`.
- **Antworten eintippen:** Die Erkennung (`matcher.js`) ignoriert Groß-/Kleinschreibung, Umlaute, Artikel, Mehrzahl und verzeiht Tippfehler; jede Antwort hat zusätzlich Synonyme.
- **Fragen:** `questions-a/b/c.js` – 120 Fragen in 15 Kategorien (Radio & Musik, Alltag, Essen, Urlaub, Schule & Arbeit, Tiere & Natur, Freizeit & Sport, Technik & Handy, Familie & Freunde, Feste, Film & Fernsehen, Kleidung, Zuhause & Garten, Gesundheit, Peinlich & Lustig), je 5–8 Antworten mit Punkten (Summe 60–100). Eigene Fragen: gleiche Struktur, prüfen mit `node anmacha-hoererwahl/tests/check-questions.js`.
- **Technik:** keine Bibliothek, Studio-Hintergrund (Scheinwerfer, Publikum, Konfetti) per Canvas 2D, Ton per WebAudio, nur Einstellungen in `localStorage`. Dateien: `engine.js` (Spielablauf, rein), `matcher.js`, `audio.js`, `studio.js`, `main.js`, `style.css`.
- **Tests:** `node anmacha-hoererwahl/tests/matcher-tests.js`, `tests/engine-tests.js`, `tests/check-questions.js`; Browser-Tests `tests/e2e.mjs` (Partien solo/zu zweit) und `tests/e2e-pair.mjs` (Spiel + 2 Handys über lokalen PeerServer).

## AnMaCha Frequenzrad – Das Buchstaben-Rätsel

- **Prinzip:** Auf der Tafel steckt ein Satz oder Begriff. Wer dran ist, dreht das Rad (24 Felder: Punktwerte 100–900, 💣 Bankrott, ⏸ Aussetzen, 🎁 Gratis-Vokal), nennt einen **Konsonanten** (Punktwert × Anzahl), kauft **Vokale** für 250 Punkte oder **löst**. Falsch/kein Treffer = nächster Spieler. Gelöst: Rundenpunkte + 500 Bonus, die anderen verlieren ihre Rundenpunkte. Eigenes Design, eigene Rätsel (kein Klon einer bestimmten Show).
- **Spieler:** 1–4 Menschen am selben Gerät, bis zu 2 Computer-Gegner (leicht/normal/schwer), 3–5 Runden.
- **Handy-Kopplung 📱:** QR-Code/Code am großen Bildschirm (PeerJS/WebRTC); jedes Handy wird das Pad **eines Spielers**: Drehen, Buchstaben auf der Handy-Tastatur wählen, Vokal kaufen, Lösung tippen, „Weiter". Ohne Handy wird am Gerät gespielt (Tastatur oder Tippen); fällt ein Handy aus, übernimmt der Gastgeber. Lokale Tests: eigener PeerServer über `?ph=host:9000`.
- **Lösung eintippen:** Umlaute/ß, Groß-/Kleinschreibung und Satzzeichen sind egal, bei längeren Sätzen werden 1–2 Tippfehler verziehen.
- **150 Rätsel** in 15 Kategorien (`puzzles-a/b/c.js`, Format `{cat, t}`); eigene Rätsel: Großbuchstaben, Wörter ≤ 13 Zeichen, max. 4 Zeilen – prüfen mit `node anmacha-frequenzrad/tests/check-puzzles.js`.
- **Technik:** Rad und Studio per Canvas 2D, Ton per WebAudio, keine Bibliothek. Dateien: `engine.js` (Spielablauf, rein), `wheel.js`, `pair.js`/`controller.js`, `audio.js`, `studio.js`, `main.js`.
- **Tests:** `tests/engine-tests.js` (Regeln, Computergegner, Rätsel-Daten), `tests/check-puzzles.js`, Browser-Tests `tests/e2e.mjs` (Partien mit Computergegnern/zu zweit) und `tests/e2e-pair.mjs` (Spiel + 2 Handys).

## AnMaCha Preisradar – Das Preis-Schätzspiel

- **Prinzip:** Preise schätzen – eigene Spielformen, eigener Name, eigene Produktliste (kein Klon einer bestimmten Show). **Präsentiert vom RicoReWi Radioportal** (Logo im Menü, in der Kopfzeile und am Ende).
- **Fünf Rundenarten:** 💶 *Gebotsduell* (geheim bieten, am nächsten dran **ohne drüber** gewinnt), 📻 *Frequenz-Skala* (Nadel auf den Preis stellen, Punkte nach Abweichung), ⚖️ *Teurer oder billiger?* (3 Vergleiche in Folge), 🛒 *Einkaufswagen* (8 Artikel, Summe möglichst genau auf das Ziel – nicht drüber, 45 s; das Ziel ist immer genau erreichbar) und zum Schluss das 🏆 *Preisfinale* (Gesamtpreis eines Dreier-Pakets).
- **Spieler:** 1–4 Menschen, bis zu 2 Computer-Gegner (leicht/normal/schwer), Show mit 4, 6 oder 8 Spielen + Finale. Ohne Handys wird das Gerät herumgereicht („🎩 Spieler X ist dran – alle anderen wegschauen!"), damit die Tipps geheim bleiben.
- **Handy-Kopplung 📱:** QR-Code/Code (PeerJS/WebRTC); jedes Handy ist das Pad eines Spielers und gibt seine Tipps **gleichzeitig und geheim** ein (Gebot, Regler, Teurer/Billiger, Einkaufswagen). Ohne Handy übernimmt der Gastgeber. Lokale Tests: eigener PeerServer über `?ph=host:9000`.
- **Produkte:** `products-a/b/c.js` (208 handelsübliche Durchschnittspreise in 15 Kategorien, ohne Markennamen; Format `{n, e, c, p, u?}`) – prüfen mit `node anmacha-preisradar/tests/check-products.js`. Alle Preise ohne Gewähr 😉
- **Technik:** keine Bibliothek; Studio und Skala per Canvas 2D, Ton per WebAudio. Dateien: `engine.js` (Wertung und Ablauf, rein), `inputs.js` (Eingabe-Elemente für Gastgeber und Handy), `gauge.js`, `pair.js`/`controller.js`, `audio.js`, `studio.js`, `main.js`.
- **Tests:** `tests/engine-tests.js` (Wertung, Rundenbau, Computer-Shows, Daten), `tests/check-products.js`, Browser-Tests `tests/e2e.mjs` (Hot-Seat + Computer) und `tests/e2e-pair.mjs` (Show + 2 Handys, inkl. abgelehnter 3. Mensch, Geheimhaltung und Fallback).

## Titanparcours – Das Hindernis-Zeitspiel

Ordner `anmacha-funkparcours/` (früher „AnMaCha Funkparcours“; Ordner, Speicherstände und Links bleiben gleich).

- **Prinzip:** Hindernis-Show nach dem Vorbild der großen Ninja-Shows im Fernsehen (eigener Name, eigene Hindernisse, eigenes Design, keine Original-Logos): Wasserbecken, Stahl-Traversen mit LED-Schild über jedem Hindernis, Tribüne, LED-Wand, Startturm und Buzzer an der Steilwand. Jeder Läufer geht **allein** auf den Parcours, es zählt die Zeit; wer ins Wasser fällt, ist raus (gewertet wird dann die Strecke). **Präsentiert vom RicoReWi Radioportal.**
- **Hindernisse:** Trittsteine, Drehwalzen, Pendelbalken (ducken), Sandsäcke, Bruchplatten, Rutschtunnel (ducken/rutschen), Seilschwung, Ringschwung, Klippenhänger (Griffleisten), Lachsleiter (im Takt springen), Schiebebrücke, Fahrstuhl, Trampolin, Hangelstangen und die Steilwand (4,25 m bis 5 m, drei Versuche). **3 Parcours:** Vorrunde (8 Hindernisse), Halbfinale (11), Finale (16); Zeitlimit 2:30.
- **Bewegung:** laufen, springen (länger halten = höher), **ducken und rutschen**; gegriffen wird automatisch, knapp verfehlte Kanten werden noch erwischt. Feste Physik mit 60 Schritten/s, die Darstellung wird zwischen den Schritten interpoliert (flüssig auf 120-Hz-Bildschirmen).
- **Look:** echtes 3D-Studio mit CC0-Texturen von Poly Haven (Gummimatten, Stahl, Holz), Studio-Spiegelungen, Wasser-Shader, Schatten und Tone Mapping; Schrift Barlow (OFL); Sprung-/Landetöne von Kenney (CC0). Herkunft und Lizenzen: `anmacha-funkparcours/assets/LIZENZEN.md`. Auf schwachen Geräten sinkt die Grafikqualität automatisch.
- **Figuren:** realistische, animierte Menschen aus den gemeinsamen [easygames-Figuren](figuren/README.md) (auch Ducken, Rutschen, Hangeln). 8 eigene Läufer plus alle Figuren aus anderen easygames, Auswahl pro Läufer über den 🧍-Knopf.
- **Show:** 1–4 Läufer nacheinander („Bereit?" → 3-2-1-LOS), nach jedem Parcours Wertung, am Ende Gesamtsieger. Ein **Geist** zeigt den bisher Schnellsten. **Training:** ein Parcours, Bestzeit und Geist werden gespeichert, Neustart aus dem Pausemenü.
- **Konsolen-Bedienung:** Ladebildschirm, Hauptmenü mit Fokus-Liste und Info-Feld, **Pausemenü** (Weiter, Lauf neu starten, Ton, Kommentator, Hauptmenü). Gamepad: Stick/Steuerkreuz laufen, A springen, B oder Stick runter ducken, Start = Pause, im Menü A = OK, B = Zurück; Vibration bei Treffern, Sturz und Ziel; Hinweise zeigen Gamepad-Knöpfe, sobald der Controller benutzt wird. Tastatur: ← → laufen, Leertaste springen, ↓/S/Shift ducken, Esc/P Pause. Touch: Stick (runter = ducken), Knöpfe Springen, Ducken, Pause, Ton.
- **Handy-Kopplung 📱:** QR-Code/Code (PeerJS/WebRTC); jedes Handy wird das Steuer-Pad eines Läufers (Stick, „Springen“, „Ducken“) und sagt „Bereit".
- **Technik:** `engine.js` (feste Physik, Parcours-Bauer, Wertung – rein), `bot.js` (Planer-Bot, beweist dass jeder Parcours machbar ist), `scene.js` (Three.js r128, PBR-Materialien, Wasser-Shader, Instanzen), `chars.js`, `menu.js` (Ladebildschirm, Menü, Tastatur- und Gamepad-Navigation, Vibration), `stick.js` (Touch), `main.js` (Ablauf, Pausemenü), `pair.js`/`controller.js`, `audio.js`.
- **Figuren/Studio:** `athlet.js` (Läufer: Rocketbox-Figuren MIT, Bewegungen CC0/MIT, gebaut mit `tools/titan-figuren.py`), `kit.js` (Material, Publikum, Partikel, Nachbearbeitung), `scene.js` (Studio und Hindernisse), `film.js` (Kamerafahrten, Vorstellung, Moderatoren-Tisch, Siegertreppchen).
- **Spielarten:** `modi.js` (Duell-Rennen, Burg-Ablauf, Online), `gegner.js` (Computer-Gegner im Worker), `burg.js` + `burgscene.js` (Chaos-Burg), `netz.js` (Raum über `cloud/fire-peer.js`), `eingabe.js` (Tastatur, Gamepads, Handys, Touch für mehrere gleichzeitig), `tiktok.js`.
- **Musik/Geräusche:** eigene Stücke, erzeugt mit `tools/titan-musik.py`.
- **Handy:** `griff.js` greift bei Touch und Handy-Pads von selbst (ein Daumen kann nicht springen und punktgenau greifen), umstellbar im Pausemenü; Kamera weiter weg, Hinweise unten. Test: `node anmacha-funkparcours/tests/handy.test.mjs` (nur Stick und Springen, jedes Hindernis).
- **Weitere Tests:** `tests/burg.test.mjs` (Bots spielen jedes Burg-Spiel), `tests/mock-peer.js` (Ersatz für den Online-Dienst im Browser-Test).
- **Tests:** `node anmacha-funkparcours/tests/engine-tests.js` (Physik, Ducken/Rutschen, jedes Hindernis einzeln mit mehreren Startzeiten, Kollisions-Fuzz, Machbarkeit aller Parcours per Bot), Browser-Tests `tests/e2e.mjs` (Show, Training, Geist, Pausemenü, Touch) und `tests/e2e-pair.mjs` (2 Handys).

## Funkhaus Reality – Das Reality-Spiel

- **Prinzip:** Man zieht selbst in ein Reality-Haus ein und spielt in Third-Person: frei laufen, reden, taktieren, Arena, Nominierung, Live-Show, Finale. Eigenes Format mit eigenem Namen, die Regeln sind an internationale Reality-Shows angelehnt. **Präsentiert vom RicoReWi Radioportal.**
- **Ausgaben** (`engine.js`, `FORMATS`): Klassik, Zwei Bereiche, Strategie, Paredão, Geheimauftrag, Drei auf der Liste, Televoto, Drei zwei eins, Geheimnisse, Kapitän, Retten und ersetzen, Funkhaus-Mix. Wendungen: Geheimraum, rotes Telefon, offene Nominierung, Doppel-Auszug, Wildcard.
- **Bereiche:** In jeder Ausgabe trennt eine Wand Luxus und arm (`G.zaun`, `r.bau`; `wandStand()`: 0 zu, 1 Fenster, 2 offen). Täglicher Wechsel mit `wechselPlan`/`wechsel` (Belohnung, Nominierung, Voting), Zusammenlegung bei vier Bewohnern (`ZUSAMMEN`).
- **Technik:** `engine.js` (Regeln, rein, als JSON speicherbar), `inhalt2.js`/`content.js` (Texte), `plan.js` (Grundriss, Kollision, Wege), `themen.js` (sechs Häuser), `arena.js` (Challenges, rein), `spiel.js` + `haus.js` (Spielleitung und KI, ohne DOM), `welt.js`/`menschen.js` (Bild, three.js 0.188 aus `drei.js`), `icons.js` (gezeichnete Symbole statt Emojis), `ui.js`, `netz.js`, `tiktok.js`, `main.js`. Bildqualität zum Testen: `?grafik=0|1|2`.
- **Häuser bauen** (`tools/funkhaus/`): `bau.js` Geometrie, `haus.mjs` Ausgabe, `licht.py` backt das Licht mit Blender, `haus-klein.mjs` verkleinert nach `assets/haus/`. Nach Änderungen an `plan.js` (Wände, Möbel) oder `themen.js` (Lampen) neu backen.
- **Online:** Der Gastgeber rechnet, jedes verbundene Gerät zeichnet das Haus selbst aus Sicht des eigenen Bewohners (bis zu 4 Menschen).
- **TikTok LIVE:** Votum per Zahl oder Name, `!rein` (Zuschauer zieht ein), Befehle für den eigenen Bewohner, 24 Geschenk-Aktionen.
- **Tests:** `node FunkhausReality/tests/<name>`: `engine-tests.js`, `plan-tests.js`, `arena-tests.js`, `check-content.js`, `spiel-tests.mjs` (ganze Staffeln ohne Bild), `e2e.mjs`, `e2e-online.mjs`, `e2e-tiktok.mjs` (Browser).

## Mach mich aus! – Die Funk-Dating-Show

- **Prinzip:** 20 Funk-Pulte mit je einer Lampe, ein Kandidat auf der Bühne. Das Wortspiel: Anmachen und Ausmachen – jedes Pult macht seine Lampe **aus**, wenn es nicht passt; am Ende wählt der Kandidat ein Pult mit brennender Lampe (eigenes Format mit eigenem Namen, kein Klon). **Präsentiert vom RicoReWi Radioportal.**
- **Eine Runde:** vier Enthüllungen – 1. erster Eindruck (Stil), 2. Steckbrief-Einspieler (zwei Neigungen), 3. Talent, 4. Quiz (dritte Neigung, ein Nogo). Nach jeder Phase entscheiden alle Pulte neu; Lampen bleiben aus. Dann optional der **Anmach-Joker** (eine Lampe wieder an), die Wahl und das **Date** mit Passgenauigkeit in Prozent. Gehen alle Lampen aus: **Blackout**.
- **Profile:** Jede Person hat einen Stil, drei Neigungen und zwei Nogos aus 12 Themen. Die Passgenauigkeit ergibt sich aus gemeinsamen Neigungen, Nogo-Treffern und Stil. KI-Pulte entscheiden nur mit dem, was bisher enthüllt wurde.
- **Menschen:** 1–4, jeder ist einmal Kandidat (🎤 Talent im Takt, Quiz – Flunkern hilft kurz, schadet beim Date) und sitzt sonst an einem Pult (💡 Typ prüfen, Lampe an lassen oder ausmachen, Beobachtungspunkte und Bonus bei der Wahl). Rangliste nach Gesamtpunkten.
- **3D-Studio:** zwei Ränge mit 20 Pulten, Bühne, LED-Wand, Scheinwerfer, Moderator, Kamerafahrten; mobil (Panel unten) und am PC (Panel rechts). **Handy-Kopplung 📱:** QR-Code/Code (PeerJS/WebRTC); jedes Handy ist das private Pad eines Menschen. Optional Sprecher-Stimme (🗣️).
- **Inhalte:** `content.js` (18 Kandidaten, 40 Pult-Besetzungen, 14 Quizfragen, Moderator- und Date-Texte) – prüfen mit `node MachMichAus/tests/check-content.js`.
- **Technik:** `engine.js` (Regeln, rein, mit Startwert nachspielbar), `studio.js` (Three.js), `panel.js`/`games.js` (Eingaben und Talent-Spiel, gleich am Gastgeber und Handy), `avatars.js`, `pair.js`/`controller.js`, `audio.js`, `main.js`.
- **Tests:** `node MachMichAus/tests/engine-tests.js` (Passgenauigkeit, Phasen, Joker, Blackout, 400 KI-Runden mit Balance), Browser-Tests `tests/e2e.mjs` (ganze Show) und `tests/e2e-pair.mjs` (2 Handys).

## ColorPop Universe – Die bunte Welt der knallenden Steine

Eigenes Knobelspiel nach dem SameGame-Prinzip (Ordner `colorpop-universe/`, ohne Bibliotheken, Canvas 2D):

- Regeln rein und deterministisch in `src/core` (Brett, Gruppen, Schwerkraft, Spalten, Spezialsteine, Punkte (n−2)²×10, +1000 für leeres Brett), Modi in `src/modes/modes.js`. Der Renderer zeichnet nur.
- 300 Level in 12 Welten, erzeugt von `tools/gen-levels.js` mit festem Startwert. Jedes Level hat ein Lösungszertifikat (`tools/level-certs.json`), das `tools/validate-levels.js` mit der echten Engine nachspielt (3 Sterne ohne Booster). 30 Rätsel mit per Breitensuche bewiesener kleinster Zugzahl.
- 14 Modi, KI-Duell mit echtem Bot in drei Stärken, Lokal zu zweit (Zugwechsel oder nacheinander). Kein Online-Duell.
- Spielstand `colorpop-universe-v1.*` (bis zu 3 Profile, Export/Import, Sicherung kaputter Stände), Google-Speicher über `cloud/anmacha-cloud.js`. Funken gibt es nur durchs Spielen; kein Echtgeld, keine Werbung.
- Tests: `node --test colorpop-universe/tests/*.test.js`, `node colorpop-universe/tools/validate-levels.js`, Browser-Test (Playwright): `node colorpop-universe/tests/smoke.js`.

## Funkblasen – Bubble Shooter

Eigener Bubble-Shooter mit Maskottchen Funki (Ordner `funkblasen/`):

- Regeln rein und deterministisch in `engine.js` (Sechseckgitter „odd-r“, 11/10 Kugeln je Reihe, Flugbahn in festen Zeitschritten – die Zielvorschau ist genau der echte Schuss). Three.js (`renderer.js`) zeichnet nur.
- 150 Level in 10 Welten (`levels.js`, aus Startwerten erzeugt, einige von Hand gebaut), Ziele: alles abräumen, Kristalle retten, Punkte. Tagesaufgabe aus UTC-Datum + Version, Endlos mit nachrückenden Reihen.
- Münzen gibt es nur für Verbesserungen; sie kaufen Designs (Optik) und den Regenbogen-Joker (einmal pro Level). Kein Echtgeld, keine Werbung.
- Spielstand `easygames.funkblasen.v1` (geprüft, kaputte Stände werden gesichert), Google-Speicher über `cloud/anmacha-cloud.js`.
- Tests: `node --test funkblasen/tests/*.test.js` (Regeln, Spezialblasen, Speicher, alle 150 Level und Tagesaufgaben werden von einem Test-Spieler mit der echten Engine gelöst). Browser-Test (Playwright): `node funkblasen/tests/smoke.js`.

## Krawallvögel 3D

Eigenes Schleuder-Physikspiel nach dem bekannten Prinzip, mit eigenen Figuren, Grafiken und Sounds:

- 150 Level in 10 Welten, jede Welt von einem Sender präsentiert, mit Endgegner König Grunz am Ende.
- 8 Vögel (Rudi, Blitz-Trio, Zisch, Bumm, Mathilde, Kurvi, Brocken, Pustebacke) mit Fähigkeiten, 6 Schweinetypen, Glas, Holz, Stein und TNT.
- Sender-Kisten geben 3.000 Bonuspunkte; die goldene Kiste jeder Welt schaltet das Senderlogo auf der Senderwand frei, weitere Logos gibt es für Sterne.
- Power-ups: Zielfernrohr, Superschleuder, Krawallsamen, Erdbeben, Mega-Adler.
- Steuerung per Touch, Maus, Tastatur und Gamecontroller; Spielstand lokal und über Google gesichert.
- Physik mit planck.js (`vendor/planck-1.4.2.min.js`), Level werden deterministisch erzeugt (`krawallvoegel/levels.js`).
- Test ohne Browser: `node tools/test-krawallvoegel.cjs` (mit `--all` spielt ein Zielbot alle 150 Level).

## Logo & Branding
Logo, App-Symbol (auch maskable), Apple-Touch-Icon und Lockup „easygames by RicoReWi × AnMaCha“ liegen in [`branding/`](branding/); `easygames-wordmark.svg` erscheint im Seitenkopf, `logo.png` ist das Symbol in 256 px, `favicon.ico` als Browser-Symbol. Dateien nur in place austauschen (Namen nicht ändern).
