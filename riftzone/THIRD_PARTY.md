# Drittanbieter-Software

Insel, Gebäudeformen, Waffen und Fahrzeuge sind eigene Arbeiten und werden im Code erzeugt.
Für Figuren, Natur und Oberflächen nutzt RIFTZONE freie Assets (alle in `client/public/assets/`, zusammengestellt mit
`node tools/make-riftzone-assets.mjs` aus Dateien, die schon im easygames-Repo liegen):

| Was | Datei(en) | Herkunft | Lizenz |
| --- | --- | --- | --- |
| Spielfiguren (zwei Grundkörper, 22 Bewegungen), Kleidung/Haut/Frisuren zur Laufzeit | `assets/figuren/mann.glb`, `frau.glb`, `anim.glb`, Baukasten `../figuren/figuren.js` | Quaternius – „Universal Base Characters“, „Universal Animation Library 1/2“ (https://quaternius.com) | CC0 1.0 |
| Realistische Spielfiguren (12 Outfits: Soldaten, Feuerwehr, Polizei, Piloten, Security, Bau) | `assets/figuren/rb/*.glb` | Microsoft Rocketbox Avatar Library – https://github.com/microsoft/Microsoft-Rocketbox (umgebaut auf das Quaternius-Skelett, `tools/riftzone-figuren/`) | MIT (`assets/figuren/rb/LICENSE.md`) |
| Helden-Outfits 12–23 (modern und Fantasy: Nova-Soldat, Technikerin Funke, Orbit-Ingenieurin, Ziva, Zugriff, Neonläufer, Schattenflamme, Schattenmagier, Eisenkönig, Templer, Orkhäuptling, Speerwache) | `assets/figuren/sf/*.glb` | Sketchfab, je Figur: „SCI-FI SuperSoldier - Game-ready“ von **SihaGames** (https://sketchfab.com/3d-models/09e0bd9c9715463584cd847d9b30a140); „Sci Fi Labor Worker Woman“ von **Flavor** (https://sketchfab.com/3d-models/25347fad949c425e8408c70d9fe90f3c); „Space Engineer F Rigged“ von **tegnemaskin** (https://sketchfab.com/3d-models/98282a36702941d3941941def844bd68); „Free Stylized Cartoon Girl Rigged Character“ von **Canino3d** (https://sketchfab.com/3d-models/dcaa822909ae4e04ad7eb85bc371a8c4); „S.W.A.T. Operator“ von **SpatialNeglect** (https://sketchfab.com/3d-models/9e82fabf26194896b5ad4a364d864eab); „Cyberpunk character“ von **3d_Bob** (https://sketchfab.com/3d-models/019f4b3fd3c74ed0bc6c8dbe9cd50d51); „Shadowflame Samurai“ von **dark_igorek** (https://sketchfab.com/3d-models/03def921ed814b3a9de5c5962b86a45c); „PBR Shadowkin Mage (Rigged)“ von **Ferocious Industries** (https://sketchfab.com/3d-models/7aab96637055455297d158584b1602cd); „Armored King“ von **Calviking073** (https://sketchfab.com/3d-models/e3978fb660cf47278485d44eeba488ef); „Templar Knight (rigged, game-ready)“ von **everlasting17th** (https://sketchfab.com/3d-models/e57edad1bb8e4dbd8573f85695ceecde); „Orc Warrior“ von **SamThePie** (https://sketchfab.com/3d-models/b69a4206ea934b8f84fb8da696bc3a44); „Armored Guard Knight Rig“ von **DM-913** (https://sketchfab.com/3d-models/b7bba7eddb13470b88eb8b24531cb6b3) – umgebaut auf das Quaternius-Skelett, vereinfacht (`tools/riftzone-figuren/sketchfab/`) | CC BY 4.0 (`assets/figuren/sf/LICENSE.md`) |
| Crossover-Helden 24–32 (Robin Hood, König Artus, Sherlock Holmes, Sun Wukong, Graf Dracula, Kopfloser Reiter, Beowulf, Minotaurus, Anubis) | `assets/figuren/sf/sf_robin.glb` … `sf_anubis.glb` | Sketchfab, je Figur: „Game ready Pirate Hunter / Viking / Medieval man“ von **Chenuka Wijesundara** (https://sketchfab.com/3d-models/9f51d396733b451bab550b406b067805); „Old king armor“ von **Pedro B. Goulart (Pebegou)** (https://sketchfab.com/3d-models/f5a4479d211e49d49937b55fd9478e85); „Man In Coat - Human Rigged Model“ von **Saitam** (https://sketchfab.com/3d-models/cd71038373d5427099a7970f1a1af2df); „Rigged Monkey Warrior“ von **Ar3Designer** (https://sketchfab.com/3d-models/eb387ab9e2534c36a4dc465afdae1261); „The Vampire Aristocrat-male“ von **milakpro** (https://sketchfab.com/3d-models/666fe6c7d1b04c64927eae2c99ede2c5); „Headless Horseman“ von **cynk** (https://sketchfab.com/3d-models/b630016903624784a6a7dca86ff7ed44); „Viking - rigged for animation“ von **Andy Woodhead** (https://sketchfab.com/3d-models/79321179bafb4d558f0cd6a4a014ba9a); „Minotaur Berserker - Free Game-Ready Character“ von **Yury Misiyuk (Tim0)** (https://sketchfab.com/3d-models/42da47ae59574ed5a6b86b49734294cc); „Anubis“ von **Nedd_Nelson** (https://sketchfab.com/3d-models/94fa7d5dd0b84398a811d3c4c57315b2) – umgebaut auf das Quaternius-Skelett, vereinfacht (`tools/riftzone-figuren/sketchfab/`) | CC BY 4.0 (`assets/figuren/sf/LICENSE.md`) |
| Laubbäume, Tannen, Busch, Felsen | `assets/nature.glb` (`laub1`, `laub3`, `tanne1`, `tanne2`, `busch1`, `fels1`) | Poly Haven – island_tree_02, island_tree_03, fir_sapling_medium, shrub_01, boulder_01 (https://polyhaven.com), aufbereitet mit `tools/make-zotik-polyhaven.mjs` | CC0 1.0 |
| Palme | `assets/nature.glb` (`palme1`) | „Realistic Palm Tree 4 Free“ von **Next Spring** – https://sketchfab.com/3d-models/realistic-palm-tree-4-free-917c18d6b2d04d33950dea6e20bc074f (vereinfacht) | CC BY 4.0 |
| Kaktus | `assets/nature.glb` (`kaktus1`) | „Realistic HD Saguaro cactus (28/30)“ von **PlantCatalog** – https://sketchfab.com/3d-models/386db8a965c443c390b91e2cc2528c7c (vereinfacht) | CC BY 4.0 |
| Autos (geparkt) und Rift-Buggy | `assets/cars/sedan.glb`, `hatchback.glb`, `suv.glb`, `pickup.glb`, `offroad.glb` | „Generic passenger car pack“ von **Comrade1280** (Sketchfab), aufbereitet aus `../pride-city-src/public/assets/cars/` | CC BY 4.0 |
| Schrift Saira Condensed (600/800/900) | `assets/fonts/saira-*.woff2` | The Saira Project Authors, über @fontsource/saira-condensed | SIL OFL 1.1 (`assets/fonts/OFL.txt`) |
| Boden- und Wandtexturen: Gras, Waldboden, Sand, Fels, Schnee, Putz, Ziegel, Holz, Dachziegel, Schiefer, Stein, Pflaster | `assets/tex/*_d.webp`, `*_n.webp` | Poly Haven – sparse_grass, forest_ground_04, coast_sand_01, mossy_rock, snow_02, brown_mud, plastered_stone_wall, mossy_brick, brown_planks_05, clay_roof_tiles, grey_roof_tiles, old_stone_wall, cobblestone_01 (Liste: `../zotik/tex/LIZENZ.md`) | CC0 1.0 |
| Asphalt | `assets/tex/asphalt_*` | Poly Haven – asphalt_02 | CC0 1.0 |
| Metallplatten | `assets/tex/metal_*` | Poly Haven – blue_metal_plate | CC0 1.0 |
| Wüstenboden/Lehm | `assets/tex/desert_*` | ambientCG – Ground090 (https://ambientcg.com) | CC0 1.0 |

Die Texturen wurden verkleinert (1024 bzw. 512 px, WebP); die Modelle sind vereinfacht. Lizenztexte:
CC0 https://creativecommons.org/publicdomain/zero/1.0/ · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/

## Klänge und Musik

Alle Geräusche und die Musik sind echte Aufnahmen (keine im Browser erzeugten Töne). Sie liegen in `client/public/assets/sfx/`
und `client/public/assets/music/` und werden mit `python3 tools/riftzone-sounds/make.py` (Liste: `tools/riftzone-sounds/liste.json`)
geschnitten, in der Lautstärke angeglichen und als MP3 gespeichert; Dauergeräusche sind zu nahtlosen Schleifen überblendet.

Musik: „Movement Proposition“ und „Stay the Course“ von Kevin MacLeod (incompetech.com),
lizenziert unter Creative Commons: By Attribution 4.0 – https://creativecommons.org/licenses/by/4.0/

| Klang im Spiel | Quelle | Lizenz |
| --- | --- | --- |
| Musik game | „Stay the Course“ von **Kevin MacLeod (incompetech.com)** – https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1900018 | CC BY 4.0 |
| Musik menu | „Movement Proposition“ von **Kevin MacLeod (incompetech.com)** – https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100778 | CC BY 4.0 |
| airship | „Airship propeller engine“ von **ilm0player** – https://freesound.org/people/ilm0player/sounds/578181/ | CC0 1.0 |
| ambient | „sfx_amb_forest_spring_afternoon-01.wav“ von **bajko** – https://freesound.org/people/bajko/sounds/385280/ | CC0 1.0 |
| build, harvestMetal | „100 CC0 SFX“ von **rubberduck** – https://opengameart.org/content/100-cc0-sfx | CC0 1.0 |
| burst | „M4 Assault rifle firing.wav“ von **mnslugger20** – https://freesound.org/people/mnslugger20/sounds/259758/ | CC0 1.0 |
| busJump | „Whoosh“ von **qubodup** – https://freesound.org/people/qubodup/sounds/60013/ | CC0 1.0 |
| chest | „Chest Opening.wav“ von **spookymodem** – https://freesound.org/people/spookymodem/sounds/202092/ | CC0 1.0 |
| click, elim, headshot, hit, hover, knock | „Interface Sounds“ von **Kenney (kenney.nl)** – https://opengameart.org/content/interface-sounds | CC0 1.0 |
| climb, door, jump, pickaxe, pickup | „50 RPG sound effects“ von **Kenney (kenney.nl)** – https://opengameart.org/content/50-rpg-sound-effects | CC0 1.0 |
| crash | „Car Crash“ von **squareal** – https://freesound.org/people/squareal/sounds/237375/ | CC0 1.0 |
| crossbow | „Crossbow Shot“ von **LeMudCrab** – https://freesound.org/people/LeMudCrab/sounds/163453/ | CC0 1.0 |
| crossbow | „Crossbow Firing“ von **GameWithBepis** – https://freesound.org/people/GameWithBepis/sounds/561475/ | CC0 1.0 |
| crossbow | „Crossbow Firing and Hitting Target“ von **Ali_6868** – https://freesound.org/people/Ali_6868/sounds/384919/ | CC0 1.0 |
| defeat, levelUp | „85 Short music jingles“ von **Kenney (kenney.nl)** – https://opengameart.org/content/85-short-music-jingles | CC0 1.0 |
| dmr | „SemiAutoRifleShot.wav“ von **SuperPhat** – https://freesound.org/people/SuperPhat/sounds/421710/ | CC0 1.0 |
| dmr | „SemiAutoRifle3“ von **SuperPhat** – https://freesound.org/people/SuperPhat/sounds/396327/ | CC0 1.0 |
| double | „Shotgun Blast 1“ von **magnuswaker** – https://freesound.org/people/magnuswaker/sounds/523091/ | CC0 1.0 |
| empty | „Empty Weapon Dry Fire“ von **Qvantor** – https://freesound.org/people/Qvantor/sounds/881271/ | CC0 1.0 |
| engine | „engine_idle_loop_1.wav“ von **RichieMcMullen** – https://freesound.org/people/RichieMcMullen/sounds/386793/ | CC0 1.0 |
| enter | „car door close.wav“ von **monotraum** – https://freesound.org/people/monotraum/sounds/208695/ | CC0 1.0 |
| explosion | „Big Far Explosion“ von **unfa** – https://freesound.org/people/unfa/sounds/156500/ | CC0 1.0 |
| explosion | „Explosion_01.wav“ von **tommccann** – https://freesound.org/people/tommccann/sounds/235968/ | CC0 1.0 |
| explosion | „large explosion 1“ von **V-ktor** – https://freesound.org/people/V-ktor/sounds/482993/ | CC0 1.0 |
| gl | „M203 Grenade Launcher 1“ von **qubodup** – https://freesound.org/people/qubodup/sounds/162402/ | CC0 1.0 |
| gl | „Grenade Launcher“ von **LeMudCrab** – https://freesound.org/people/LeMudCrab/sounds/163458/ | CC0 1.0 |
| glide | „Parachute Opening 2 Options“ von **2create** – https://freesound.org/people/2create/sounds/620310/ | CC0 1.0 |
| harvestStone | „Small Rock and Stone Hits.wav“ von **lolamadeus** – https://freesound.org/people/lolamadeus/sounds/179365/ | CC0 1.0 |
| harvestStone | „Stone hit“ von **CamoMano** – https://freesound.org/people/CamoMano/sounds/431019/ | CC0 1.0 |
| harvestWood | „Chop.ogg“ von **egomassive** – https://freesound.org/people/egomassive/sounds/536736/ | CC0 1.0 |
| harvestWood | „Chopping wood 02“ von **micahlg** – https://freesound.org/people/micahlg/sounds/421929/ | CC0 1.0 |
| heal | „Wrapping cloth“ von **ChuckleNutsDev** – https://freesound.org/people/ChuckleNutsDev/sounds/718668/ | CC0 1.0 |
| hurt | „VisceralBulletImpacts.wav“ von **u1769092** – https://freesound.org/people/u1769092/sounds/423301/ | CC0 1.0 |
| land | „BODY FALL - V HVY - DIRT“ von **leonelmail** – https://freesound.org/people/leonelmail/sounds/504626/ | CC0 1.0 |
| minigun | „Minigun“ von **Breviceps** – https://freesound.org/people/Breviceps/sounds/557595/ | CC0 1.0 |
| mpistol | „Uzi burst.mp3“ von **CraftyIndividual** – https://freesound.org/people/CraftyIndividual/sounds/418433/ | CC0 1.0 |
| pad | „trampoline bounce.wav“ von **zepurple** – https://freesound.org/people/zepurple/sounds/540276/ | CC0 1.0 |
| pickaxe | „hit - metallic 01.wav“ von **Anthousai** – https://freesound.org/people/Anthousai/sounds/406562/ | CC0 1.0 |
| pistol | „9mm pistol shot“ von **michorvath** – https://freesound.org/people/michorvath/sounds/427592/ | CC0 1.0 |
| pistol | „Pistol Shot“ von **LeMudCrab** – https://freesound.org/people/LeMudCrab/sounds/163456/ | CC0 1.0 |
| rain | „Light Rain“ von **soundrecorder7** – https://freesound.org/people/soundrecorder7/sounds/167034/ | CC0 1.0 |
| reload | „Assault Rifle Reload“ von **qubodup** – https://freesound.org/people/qubodup/sounds/815879/ | CC0 1.0 |
| reload | „Rifle-or-shotgun-reload.wav“ von **MaximBomba** – https://freesound.org/people/MaximBomba/sounds/432141/ | CC0 1.0 |
| rifle | „AssaultRifle1.wav“ von **SuperPhat** – https://freesound.org/people/SuperPhat/sounds/404562/ | CC0 1.0 |
| rifle, smg | „Rifle Shooting“ von **qubodup** – https://freesound.org/people/qubodup/sounds/238916/ | CC0 1.0 |
| rocket | „Rocket Launch.flac“ von **qubodup** – https://freesound.org/people/qubodup/sounds/182794/ | CC0 1.0 |
| shield | „Drink Sip and Swallow“ von **OwlStorm** – https://freesound.org/people/OwlStorm/sounds/320139/ | CC0 1.0 |
| shieldBreak | „Glass Break“ von **unfa** – https://freesound.org/people/unfa/sounds/221528/ | CC0 1.0 |
| shotgun | „20 gauge shotgun gunshot“ von **michorvath** – https://freesound.org/people/michorvath/sounds/427595/ | CC0 1.0 |
| shotgun | „Shotgun Shot“ von **LeMudCrab** – https://freesound.org/people/LeMudCrab/sounds/163455/ | CC0 1.0 |
| slide | „Boots Gravel Feet Slide  1_5“ von **Joao_Janz** – https://freesound.org/people/Joao_Janz/sounds/504383/ | CC0 1.0 |
| slide | „SLIDING ON GRAVEL.wav“ von **trexlasso** – https://freesound.org/people/trexlasso/sounds/630008/ | CC0 1.0 |
| smg | „Submachine gun automatic fire.wav“ von **SuperPhat** – https://freesound.org/people/SuperPhat/sounds/417689/ | CC0 1.0 |
| sniper | „FPS Sniper Shot“ von **qubodup** – https://freesound.org/people/qubodup/sounds/816114/ | CC0 1.0 |
| sniper | „Sniper Shot“ von **LeMudCrab** – https://freesound.org/people/LeMudCrab/sounds/163460/ | CC0 1.0 |
| splash | „SPLASH.wav“ von **petenice** – https://freesound.org/people/petenice/sounds/9508/ | CC0 1.0 |
| step | „Fantozzi's Footsteps (Grass/Sand & Stone)“ von **Fantozzi (hochgeladen von qubodup)** – https://opengameart.org/content/fantozzis-footsteps-grasssand-stone | CC0 1.0 |
| storm | „Howling winter storm ambient sounds“ von **DBlover** – https://freesound.org/people/DBlover/sounds/505999/ | CC0 1.0 |
| swing | „Clean fast Swoosh.aiff“ von **Danjocross** – https://freesound.org/people/Danjocross/sounds/507466/ | CC0 1.0 |
| swing | „swosh swinging sword 37.flac“ von **qubodup** – https://freesound.org/people/qubodup/sounds/60024/ | CC0 1.0 |
| throw | „quick woosh“ von **florianreichelt** – https://freesound.org/people/florianreichelt/sounds/683101/ | CC0 1.0 |
| victory | „Success Fanfare Trumpets.mp3“ von **FunWithSound** – https://freesound.org/people/FunWithSound/sounds/456966/ | CC0 1.0 |
| wind | „Car Strong Wind Noise.mp3“ von **FunWithSound** – https://freesound.org/people/FunWithSound/sounds/439242/ | CC0 1.0 |
| zoneWarn | „Air Raid Siren Alarm“ von **Poligonstudio** – https://freesound.org/people/Poligonstudio/sounds/412171/ | CC0 1.0 |

| Paket | Version | Lizenz | Verwendung |
| --- | --- | --- | --- |
| three | 0.180.0 | MIT | 3D-Darstellung (WebGL 2), `BufferGeometryUtils` |
| ws | 8.21.3 | MIT | WebSocket-Server |
| vite | 7.1.12 | MIT | Entwicklung und Build |
| esbuild | 0.28.2 | MIT | alternativer Build, Server-Bündel |
| typescript | 6.0.3 | Apache-2.0 | Programmiersprache und Typprüfung |
| tsx | 4.19.2 | MIT | Tests und Server im Entwicklungsmodus |
| playwright | 1.56.1 | Apache-2.0 | Browser-Tests |
| @types/three, @types/node | – | MIT | Typdefinitionen |

RIFTZONE ist ein unabhängiges Spiel mit eigener Marke. Es nutzt nur allgemeine Spielmechaniken des
Battle-Royale-Genres und enthält keine Inhalte, Namen, Figuren, Karten, Klänge oder Oberflächen anderer Spiele.
