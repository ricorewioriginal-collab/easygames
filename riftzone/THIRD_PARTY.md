# Drittanbieter-Software

Insel, Gebäudeformen, Waffen, Fahrzeuge, Klänge und Musik sind eigene Arbeiten und werden im Code erzeugt.
Für Figuren, Natur und Oberflächen nutzt RIFTZONE freie Assets (alle in `client/public/assets/`, zusammengestellt mit
`node tools/make-riftzone-assets.mjs` aus Dateien, die schon im easygames-Repo liegen):

| Was | Datei(en) | Herkunft | Lizenz |
| --- | --- | --- | --- |
| Spielfiguren (zwei Grundkörper, 22 Bewegungen), Kleidung/Haut/Frisuren zur Laufzeit | `assets/figuren/mann.glb`, `frau.glb`, `anim.glb`, Baukasten `../figuren/figuren.js` | Quaternius – „Universal Base Characters“, „Universal Animation Library 1/2“ (https://quaternius.com) | CC0 1.0 |
| Realistische Spielfiguren (12 Outfits: Soldaten, Feuerwehr, Polizei, Piloten, Security, Bau) | `assets/figuren/rb/*.glb` | Microsoft Rocketbox Avatar Library – https://github.com/microsoft/Microsoft-Rocketbox (umgebaut auf das Quaternius-Skelett, `tools/riftzone-figuren/`) | MIT (`assets/figuren/rb/LICENSE.md`) |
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
