# RicoReWi World – Herkunft und Lizenzen

Alle Modelle und Texturen sind frei nutzbar (CC0 / Public Domain) – außer den Stadtbewohnern unten (CC BY 4.0 / MIT, Namensnennung). Es werden keine Schlüssel gebraucht; Online-Treffen laufen über `../cloud/fire-peer.js`.

| Was | Datei(en) | Herkunft | Lizenz |
|---|---|---|---|
| Figuren (Spieler, Bewohner, DJs, Andrew & Marco) mit Animationen | `../figuren/` (gemeinsam für alle easygames) | Quaternius – „Universal Base Characters“, „Universal Animation Library 1/2“ | CC0 1.0 |
| Gehwegplatten, Rasen | `assets/tex/paving_*`, `grass_*` | ambientCG – „PavingStones038“, „Grass001“ | CC0 1.0 |
| Asphalt | `assets/tex/asphalt_*` | Poly Haven – „asphalt_02“ | CC0 1.0 |
| Hausfassaden mit Nachtfenstern | `assets/tex/fac018_*`, `fac019_*`, `fac020_*` | ambientCG – „Facade018A–C“, „Facade019A–C“, „Facade020A–C“ (Nachtfenster aus den beleuchteten Varianten B/C abgeleitet) | CC0 1.0 |
| Rinde | `assets/tex/tree_bark_*` | ambientCG – „Bark014“ | CC0 1.0 |
| Zweige von Esche und Tanne | `assets/tex/leaf_ash.webp`, `leaf_pine.webp` | EZ-Tree von Daniel Greenheck (wie in `../ideallinie/LIZENZEN.md`), Farbränder angepasst | MIT |
| Palmwedel, Palmenrinde | `assets/tex/leaf_palm.webp`, `bark_palm.webp` | ambientCG (aus Pride City, siehe `../pride-city/CREDITS.md`) | CC0 1.0 |
| Marmor, Samt, Leinen | `assets/tex/marble_*`, `velvet_*`, `linen_col.jpg` | ambientCG – „Marble016“, „Fabric003“, „Fabric001“ | CC0 1.0 |
| Holzdielen | `assets/tex/wood_*` | Poly Haven – „brown_planks_05“ | CC0 1.0 |
| Wasserwellen (Normalenkarte) | `assets/tex/water_nor.jpg` | selbst erzeugt (aus Pride City) | CC0 1.0 |
| Laterne, Parkbank, Pflanzkübel, Mülleimer | `assets/props/*.glb` | Poly Haven – „street_lamp_01“, „modular_street_seating“, „planter_box_02“, „metal_trash_can“ | CC0 1.0 |
| Möbel (Sofa, Sessel, Couchtisch, Beistelltisch, Stuhl, Holzschrank, Industrielampe, Pflanzen) | `assets/furn/*.glb` | Poly Haven – „sofa_02“, „modern_arm_chair_01“, „modern_coffee_table_01“, „side_table_01“, „dining_chair_02“, „modern_wooden_cabinet“, „industrial_pipe_lamp“, „potted_plant_01/02“ | CC0 1.0 |
| Himmel-Spiegelungen | `assets/env/tag.hdr` | Poly Haven (wie in `../ideallinie/LIZENZEN.md`) | CC0 1.0 |
| Autos im Straßenverkehr | `assets/cars/sedan.glb`, `hatchback.glb`, `taxi.glb`, `compact.glb` (aus Pride City übernommen) | „Generic passenger car pack“ von Comrade1280 (Sketchfab) – https://sketchfab.com/3d-models/generic-passenger-car-pack-20f9af9b8a404d5cb022ac6fe87f21f5 | CC BY 4.0 (Namensnennung) |
| Gastfigur Zotik (Fuchs) | `assets/guests/zotik.glb` (aus dem Spiel Zotik übernommen) | „KAI – The Little Fox Warrior (Animated)“ von Realidad Aumentada Empezando Desde Cero (Sketchfab), umgefärbt nach dem Zotik-Master-Sheet | CC BY 4.0 (Namensnennung) |
| Taschi (Haustier von Jannis) | `assets/guests/taschi.glb` (aus dem Spiel Taschi) | Quaternius – „Ultimate Monsters Bundle“ | CC0 1.0 |
| Sender-Logos | `assets/logos/*.jpg` | RicoReWi Radio / laut.fm-Sender des Netzwerks – mit Erlaubnis von RicoReWi | alle Rechte bei RicoReWi |
| Schrift Fredoka | `../vendor/fonts/` | Google Fonts | SIL Open Font License |
| 3D-Grafik | `three.js` r128 (+ GLTFLoader) | https://threejs.org | MIT |

Musikfakten im Spiel kommen live aus der deutschen Wikipedia (Einleitungssatz zum Künstler, Quelle wird angezeigt, CC BY-SA); Sender-Infos live von laut.fm.
Das AnMaCha-Team (Andrew, Marco, Teresa, Andy, ricorewi) ist nach den Team-Fotos auf ricorewi-radio.de nachempfunden.

Selbst gebaut für RicoReWi World: Stadtplan, Funkturm, Brunnen, Club-Innenräume (Tanzfläche, DJ-Pult, Bar, Lichtshow), Podcast-Studio,
Spielhalle, Wohnung, Leuchtschilder, Bildschirme, Himmel mit Tag und Nacht, Oberfläche und Texte.
Live-Radio und „Jetzt läuft“ kommen von laut.fm (`stream.laut.fm`, `api.laut.fm`).
- AERU (Winddrache, nachgebaut aus `aeru/game.js`) und die Brainrot-Figuren (`js/brainrot-chars.js`, Kopie aus `brainrot-parkour/js/chars.js`) sind eigene easygames-Figuren.
- Tattoo-Motive, Merch-Aufdrucke (Senderlogos von RicoReWi Radio) und Freibad/Mall sind eigene Zeichnungen bzw. prozedural im Spiel erzeugt.
- Haustiere und Tiere der Buchfiguren sind eigene, prozedural erzeugte Modelle (js/pets.js).
- Figuren im RadioFloh!-Club stammen aus gemeinfreien Werken (Wilhelm Busch, Heinrich Hoffmann, Johanna Spyri, Carlo Collodi, Lewis Carroll, Selma Lagerlöf, Brüder Grimm); gestaltet nach den Original-Büchern, nicht nach späteren Verfilmungen.

## Stadtbewohner (`assets/people/`, `js/people.js`)

| Was | Datei(en) | Herkunft | Lizenz |
|---|---|---|---|
| Stadtbewohner und Outfits (Anzug, Bluse, Rock, Pulli, RicoReWi …) | `assets/people/pc_c*.glb` | „Citizen NPC Pack“ von 00amza (Sketchfab), auf das Rocketbox-Skelett gebracht – wie in Pride City (`../pride-city/CREDITS.md`) | CC BY 4.0 |
| Street-Outfits | `pc_gangster.glb`, `pc_streetg.glb` | „Gangster Rigged“ / „Street Gangster“ von PropShop (Sketchfab) | CC BY 4.0 |
| Tarek | `pc_yakuza.glb` | „Yakuza“ von Abrazafarolas (Sketchfab) | CC BY 4.0 |
| Polizei, Feuerwehr, Ärztin | `pc_police_*.glb`, `pc_fire_*.glb`, `pc_medic_f.glb` | Aayush.Bhattarai, benhimarthi18, ArtIsInFormation, UMassDML (Sketchfab) | CC BY 4.0 |
| Köchin, Kurier | `Chef_Female_01.glb`, `Delivery_Male_01.glb` | Microsoft Rocketbox Avatar Library | MIT |
| Bewegungen (Stehen, Gehen, Laufen, Winken, Tanzen, Jubeln, Klatschen, Lachen, Sitzen, Reden) | `assets/people/{m,f}_*.glb` | Microsoft Rocketbox Avatar Library | MIT |
| Titelbild (Key-Art) | `assets/keyart.jpg`, `card.jpg` | RicoReWi | eigenes Bild |

## Regenbogenviertel (früher eigenes Spiel „Pride City“)

| Was | Datei(en) | Herkunft | Lizenz |
|---|---|---|---|
| Autos Sport, SUV, Pickup, Coupé | `assets/cars/*_lo.glb` | „Generic passenger car pack“ von Comrade1280 (Sketchfab) | CC BY 4.0 |
| Pride-Bus | `assets/rides/bus.glb` | „City Bus - rigged \| RoAZ-5236“ von Yo.Ri (Sketchfab) | CC BY 4.0 |
| Boot im Hafen | `assets/rides/boat.glb` | „Riva aquarama lamborghini“ von Anton Kovalev (Sketchfab) | CC BY 4.0 |
| Zugmaschine der Festwagen | `assets/rides/flatbed.glb` | „Lightbody '90 MD Flatbed“ von Daniel Zhabotinsky (Sketchfab) | CC BY 4.0 |
| Glitzer-Flitzer der Inseln | `assets/rides/hoverbike.glb` | „Hover bike - The Rocket“ von TuppsM (Sketchfab) | CC BY 4.0 |
| Strandsand | `assets/tex/sand_*.jpg` | Poly Haven – „coast_sand_01“ | CC0 1.0 |
| Romane „Ich bin das Licht“, „Leuchtfeuer“ samt Titelbildern | `data/romane/` | RicoReWi (Ricardo Ramon Reimer Wiebe) | alle Rechte beim Autor |

Fahrzeuge ausgerichtet, vereinfacht und verkleinert. Häuser, Bühnen, Schloss, Karussell, Leuchtturm und Minispiele sind selbst gebaut.
Figuren im Märchengarten nach gemeinfreien Märchen (Brüder Grimm, Hans Christian Andersen); Smaragdland, Wunderland und Perlenbucht nach den gemeinfreien Büchern von L. Frank Baum, Lewis Carroll und Hans Christian Andersen.

## LED-Wände und Innenräume
Bilder in `assets/led/` und Texte in `data/pride-wand.json`: PRIDE by RicoReWi (pride.ricorewi.de), RicoReWi.de und RicoReWi Radio, eigene Inhalte. Die 25 Innenräume (`js/innenhaus.js`) sind selbst gebaut.

## Medienwelt und Podcast Studio
Texte, Quizfragen und 277 Sprachaufnahmen in `data/podcast.json` und `assets/podcast/`: aus „AnMaCha Podcast Tycoon“ (eigenes Spiel, `../anmacha-podcast-tycoon`), übernommen mit `tools/make-world-podcast.cjs`. Katze `assets/podcast/cat.glb`: Quaternius „Ultimate Monsters“, CC0. Geschichte „Dreizehn Frequenzen“, Wandbilder, Rampen, Funkmasten und Spielzeug sind selbst gebaut.

## Oberfläche, Großstadt und Reisen
Symbole in `js/icons.js`: Font Awesome Free 6 (fontawesome.com), CC BY 4.0. Schrift Saira (`assets/fonts/saira-*.woff2`): Omnibus-Type, SIL Open Font License 1.1. Südstadt, Sunset Drive, Bahnhöfe, Züge, Flughafen, Flugzeuge, Isla Frequenza, Palmen, Fassaden und alle 13 Minispiel-Bühnen sind selbst gebaut.

## Menschen aus aller Welt, Badesachen und Tänze

| Was | Datei(en) | Herkunft | Lizenz |
|---|---|---|---|
| Bewohner der Stadt (33 Figuren) | `assets/people/pc_r00.glb` … `pc_r32.glb` | Microsoft Rocketbox Avatar Library, umgewandelt mit `tools/rocketbox-glb.py` | MIT |
| Mateo Reyes, Valentina Cruz (erfunden) | `pc_h1.glb`, `pc_h2.glb` | Grundkörper Microsoft Rocketbox, Gesichtsform, Haut und Haare selbst gebaut (`tools/helden-figuren.py`) | MIT |
| Soldatinnen und Soldaten | `pc_bw1.glb` … `pc_bw3.glb` | Microsoft Rocketbox, eigenes Fleckmuster ohne Abzeichen (`tools/soldaten-figuren.py`) | MIT |
| RicoReWi (nach dem Pride-City-Cover) | `pc_rico.glb` | Körper und Kopf Microsoft Rocketbox, Bart, Farben und Schmuck selbst gebaut (`tools/rico-figur.py`) | MIT |
| Team: Marco, Andrew, Andy, Teresa | `pc_marco.glb`, `pc_andrew.glb`, `pc_andy.glb`, `pc_teresa.glb` | Grundlage Microsoft Rocketbox; Frisur, Bart, Statur und Kleidung nach Team-Fotos nachgebaut, ohne Foto-Texturen (`tools/team-figuren.py`) | MIT |
| Hiro, Mei, Jin, Yuna | `pc_c03.glb`, `pc_c14.glb`, `pc_c06.glb`, `pc_c07.glb` | „Citizen NPC Pack“ von 00amza (Sketchfab) | CC BY 4.0 |
| Kinder in der Stadt | `pc_k01.glb` … `pc_k04.glb` | Microsoft Rocketbox Avatar Library, umgewandelt mit `tools/rocketbox-glb.py` | MIT |
| Hunde und Katzen | `assets/pets/*.glb` | eigene Arbeit, erzeugt mit `tools/tiere.py`; Fell und Bewegung in `js/tiere.js` | eigene |
| Körper unter Bade- und Sportsachen | `mh_m1.glb` … `mh_f4.glb` | MakeHuman (wie in Pride City) | CC0 1.0 |

Die Figuren sind erfundene Personen. Badesachen, Sportsachen, Muskeln und Schweißperlen zeichnet `js/sport.js`; die Körper erscheinen im Spiel nur bekleidet.
Tänze und Bühnenbewegungen (`js/tanz.js`) sind selbst animiert, nachempfunden bekannten Tänzen; Originalmusik ist nicht enthalten. Oberflächen der Stadt: `js/echt.js`.

## Kaserne, Schloss, Villa, Kreuzfahrtschiff und Filmset
Gebäude, Panzer, Schiff, Delfine und Requisiten (`js/macht.js`, `js/schiff.js`, `js/szene2.js`) sind selbst gebaut. Personen, Parteien und Königshaus sind frei erfunden, ohne echte Abzeichen oder Wappen.
