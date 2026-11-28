# Drittanbieter-Software

Insel, Gebäudeformen, Waffen, Fahrzeuge, Klänge und Musik sind eigene Arbeiten und werden im Code erzeugt.
Für Figuren, Natur und Oberflächen nutzt RIFTZONE freie Assets (alle in `client/public/assets/`, zusammengestellt mit
`node tools/make-riftzone-assets.mjs` aus Dateien, die schon im easygames-Repo liegen):

| Was | Datei(en) | Herkunft | Lizenz |
| --- | --- | --- | --- |
| Spielfiguren (zwei Grundkörper, 22 Bewegungen), Kleidung/Haut/Frisuren zur Laufzeit | `assets/figuren/mann.glb`, `frau.glb`, `anim.glb`, Baukasten `../figuren/figuren.js` | Quaternius – „Universal Base Characters“, „Universal Animation Library 1/2“ (https://quaternius.com) | CC0 1.0 |
| Realistische Spielfiguren (12 Outfits: Soldaten, Feuerwehr, Polizei, Piloten, Security, Bau) | `assets/figuren/rb/*.glb` | Microsoft Rocketbox Avatar Library – https://github.com/microsoft/Microsoft-Rocketbox (umgebaut auf das Quaternius-Skelett, `tools/riftzone-figuren/`) | MIT (`assets/figuren/rb/LICENSE.md`) |
| Helden-Outfits 12–23 (modern und Fantasy: Nova-Soldat, Technikerin Funke, Orbit-Ingenieurin, Ziva, Zugriff, Neonläufer, Schattenflamme, Schattenmagier, Eisenkönig, Templer, Orkhäuptling, Speerwache) | `assets/figuren/sf/*.glb` | Sketchfab, je Figur: „SCI-FI SuperSoldier - Game-ready“ von **SihaGames** (https://sketchfab.com/3d-models/09e0bd9c9715463584cd847d9b30a140); „Sci Fi Labor Worker Woman“ von **Flavor** (https://sketchfab.com/3d-models/25347fad949c425e8408c70d9fe90f3c); „Space Engineer F Rigged“ von **tegnemaskin** (https://sketchfab.com/3d-models/98282a36702941d3941941def844bd68); „Free Stylized Cartoon Girl Rigged Character“ von **Canino3d** (https://sketchfab.com/3d-models/dcaa822909ae4e04ad7eb85bc371a8c4); „S.W.A.T. Operator“ von **SpatialNeglect** (https://sketchfab.com/3d-models/9e82fabf26194896b5ad4a364d864eab); „Cyberpunk character“ von **3d_Bob** (https://sketchfab.com/3d-models/019f4b3fd3c74ed0bc6c8dbe9cd50d51); „Shadowflame Samurai“ von **dark_igorek** (https://sketchfab.com/3d-models/03def921ed814b3a9de5c5962b86a45c); „PBR Shadowkin Mage (Rigged)“ von **Ferocious Industries** (https://sketchfab.com/3d-models/7aab96637055455297d158584b1602cd); „Armored King“ von **Calviking073** (https://sketchfab.com/3d-models/e3978fb660cf47278485d44eeba488ef); „Templar Knight (rigged, game-ready)“ von **everlasting17th** (https://sketchfab.com/3d-models/e57edad1bb8e4dbd8573f85695ceecde); „Orc Warrior“ von **SamThePie** (https://sketchfab.com/3d-models/b69a4206ea934b8f84fb8da696bc3a44); „Armored Guard Knight Rig“ von **DM-913** (https://sketchfab.com/3d-models/b7bba7eddb13470b88eb8b24531cb6b3) – umgebaut auf das Quaternius-Skelett, vereinfacht (`tools/riftzone-figuren/sketchfab/`) | CC BY 4.0 (`assets/figuren/sf/LICENSE.md`) |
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
