# Anime-Figuren in Zotik

`f1.glb`, `f2.glb`, `m1.glb`, `m2.glb` stammen aus den VRoid-Beispielmodellen des VRoid-Projekts (pixiv):
Base_Female, HairSample_Female, Base_Male, HairSample_Male. Lizenz laut Modelldaten: **CC0** (gemeinfrei).

Aufbereitet mit `tools/make-zotik-figs.mjs`: ohne Gesichtsausdrücke, verkleinerte Texturen, Haare/Kleidung/Iris hell-grau
(Zotik färbt sie je Figur nach den Master-Sheets ein), Teilstücke zusammengelegt, Geometrie quantisiert.

## KayKit (Ordner `kk/`)

Figuren, Bewegungen und Requisiten aus den KayKit-Paketen von **Kay Lousberg** (www.kaylousberg.com):
Skeletons 1.1, Adventurers 2.0, Fantasy Weapons Bits 1.0 und Dungeon Pack 1.1 (jeweils FREE). Lizenz: **CC0** (gemeinfrei).
Aufbereitet mit `tools/make-zotik-kaykit.mjs` (Auswahl, quantisierte Geometrie, Bewegungen ohne Netze und ausgedünnt).

## Quaternius Bestiary (Ordner `qb/`)

Imp und Puglin aus „Bestiary – Dungeon Monsters Kit“ (Standard) von **Quaternius** (quaternius.com),
Lizenz: Quaternius Asset License v1.0 – Verwendung in Spielen erlaubt; die Modelle dürfen nicht als eigenständiges
Asset-Paket weitergegeben oder verkauft werden. Aufbereitet mit `tools/make-zotik-bestiary.mjs` (verkleinerte Texturen,
ohne Normal-/ORM-Karten, quantisiert). Bewegt werden sie in Zotik prozedural über die Knochen.

## Wizp Fantasy Environment Pack (Ordner `wz/`)

Bäume, Felsen und Friedhofsteile aus „Lowpoly Stylized Fantasy Environment Pack“ von **Wizp** (wizp.itch.io), Lizenz laut Seite **CC0**
(„can be used for any purpose, commercial or not, just can't be resold“). Auswahl und Verkleinerung mit `tools/make-zotik-wizp.mjs`.

## KayKit – Medieval Builder Pack (Kay Lousberg, CC0)
`kb/kb.glb` (zusammen mit Wänden, Böden und Säulen aus dem KayKit Dungeon Pack, ebenfalls CC0): Burg, Wachturm, Mühlen, Markt, Brunnen und weitere Gebäude.
Quelle: https://kaylousberg.itch.io/kaykit-medieval-builder-pack · Lizenz: Creative Commons Zero (CC0 1.0). Aufbereitung: `tools/make-zotik-kaybuild.mjs`.
- Quaternius (CC0, quaternius.com): qr/qr.glb – animiertes Basismodell für alle Menschen-Figuren außer Zotik (Rollen-Looks in src/quat.js und kaykit.js).

## Sketchfab-Figuren (Ordner `sf/`)

Alle CC-BY 4.0, mit verkleinerten Texturen und vereinfachten Netzen (gltf-transform):
- `anime.glb` – „Stylized Anime Female Character“ von DevPoly3D
- `rogue.glb` – „Animated Stylized Character – Rogue Warrior“ von Karthik Naidu
- `ritter.glb` – „Fantasy Warrior | Free Low-Poly 3D Model“ von Stan
- `magier.glb` – „Stylized Battle Wizard“ von Aartee

Monster (`sf/m_*.glb`, alle CC-BY 4.0, verkleinert):
- `m_wolf` – „Stylized Wolf“ von ESO · `m_pilz` – „Mushroom Warrior“ von Muru · `m_tiger` – „Running Tiger“ von Amil (francescolima74)
- `m_troll` – „Troll“ von SJunior3d · `m_ratte` – „Rat Animated“ von Shintokin · `m_spinne` – „Spider animated character“ von TheGameAssets
- `m_skorpion` – „Scorpion“ von anthonyvanoo · `m_hai` – „Great White Shark“ von Mateus Schwaab · `m_qualle` – „jellyfish“ von yanix
- `m_fledermaus` – „Emerald Bat“ von CataRackta · `m_geist` – „Cute ghost“ von Urielgc · `m_geist2` – „Rigged Animated Ghost“ von Dani
- `m_eisgolem` – „Drugdör The Golem Animated“ von Phons · `m_steingolem` – „Golem Rigged“ von FourthGreen · `m_affe` – „Monkey“ von tomkranis
- `m_schleim` – „Ice Cream Slime“ von Empsy

## Sketchfab – stilisierte Natur (Ordner `sf/`, CC BY 4.0)
`sf/sf.glb`: Bäume, Busch, Baumstumpf, Felsen und Blumen. Lizenz jeweils **Creative Commons Attribution 4.0** (https://creativecommons.org/licenses/by/4.0/).
Geändert: zu einer Datei zusammengefasst, Texturen verkleinert, Normal-/ORM-Karten entfernt, Geometrie quantisiert, Eiche vereinfacht (`tools/make-zotik-sketchfab.mjs`).
- „Stylized Low Poly Fantasy Oak Tree“ von **Specter** – https://sketchfab.com/3d-models/stylized-low-poly-fantasy-oak-tree-7487e9ceb2e14fbf9c5e31b01a93d545
- „Pine Tree [Game-ready]“ von **Wenedi** – https://sketchfab.com/3d-models/pine-tree-game-ready-dc3fbd9205cf4027a4455d1f415e0478
- „Coconut Tree“ von **sujirour** – https://sketchfab.com/3d-models/coconut-tree-d141941578044b0f861ca83b36d4c411
- „Stylized Bush“ von **Daniel (danielpetrov)** – https://sketchfab.com/3d-models/stylized-bush-9d9ce79d3ae040619e96d5b22c7de1a6
- „Free Pack - Rocks Stylized“ von **PolyOne Studio** – https://sketchfab.com/3d-models/free-pack-rocks-stylized-7c60b4d1b8ab4187965f30c5e0212fc0
- „Stylized tree stump“ von **Aartee** – https://sketchfab.com/3d-models/stylized-tree-stump-04d51f5c2fb643aab3b93b451d1b77c9
- „Stylized Flowers and Dandelions“ von **Botanical_Blacksmith** – https://sketchfab.com/3d-models/stylized-flowers-and-dandelions-bffdeb9b066c43ac9456d9899e37d509

## Poly Haven – echte Bäume, Büsche, Felsen und Pflanzen (Ordner `ph/`)

`ph/ph.glb` (Handy) und `ph/ph-hi.glb` (PC/TV, größere Texturen) stammen aus 3D-Scans und Modellen von **Poly Haven** (https://polyhaven.com), Lizenz **CC0** (gemeinfrei):
island_tree_01/02/03, jacaranda_tree, tree_small_02, fir_sapling_medium, pine_sapling_small, quiver_tree_01/02, searsia_lucida, dead_tree_trunk, dead_tree_trunk_02, dead_quiver_trunk,
shrub_01–04, wild_rooibos_bush, fern_02, nettle_plant, grass_medium_01, flower_gazania, periwinkle_plant, dandelion_01, pachira_aquatica_01, calathea_orbifolia_01, tree_stump_01/02,
boulder_01, rock_07, rock_09, stone_01, rock_moss_set_01/02, namaqualand_boulder_02, namaqualand_boulders_01, moon_rock_01/03, rock_face_01.
Aufbereitung: `tools/make-zotik-polyhaven.mjs` (Stamm stark vereinfacht, Krone als Astkarten aus dem Original gezeichnet, Fernansicht), Einbindung: `zotik-src/src/nat.js`.

Requisiten (Poly Haven, CC0): wine_barrel_01 (Holzfass), wooden_crate_02 (Holzkiste) – in models/ph/ph.glb als `fass` und `kiste`, ersetzen die Spielzeug-Fässer und -Kisten.
treasure_chest (Schatztruhe, Poly Haven, CC0) – als `truhe` und `truhedeckel` (Deckel klappt auf), ersetzt die Spielzeug-Truhen.

Palme, Kakteen und Fliegenpilz in `ph/ph.glb` stammen von Sketchfab, Lizenz **CC-BY 4.0** (https://creativecommons.org/licenses/by/4.0/), für das Spiel vereinfacht:
- „Realistic Palm Tree 4 Free“ von **Next Spring** – https://sketchfab.com/3d-models/realistic-palm-tree-4-free-917c18d6b2d04d33950dea6e20bc074f (`palme1`)
- „Realistic HD Saguaro cactus (28/30)“ von **PlantCatalog** – https://sketchfab.com/3d-models/386db8a965c443c390b91e2cc2528c7c (`kaktus1`)
- „Realistic HD Saguaro cactus (9/30)“ von **PlantCatalog** – https://sketchfab.com/3d-models/98c0ece0c70b40e09c9c69446047cab5 (`kaktus2`)
- „Fly Agaric Mushroom“ von **Timothy Hsu** – https://sketchfab.com/3d-models/d6c3876f091b4de49a38553a177bab0f (`pilz2`)

## hs/hs.glb – Lunaris-Häuser (Sketchfab, CC BY 4.0)
Aufbereitet mit `tools/make-zotik-houses.mjs` (verkleinert, Tür nach vorn gedreht, Texturen 1024 px).
- hs1: „Fantasy House“ von LowlyPoly – https://sketchfab.com/3d-models/fantasy-house-ed9c83a3f88a4b5682a40e1180ab91e0 – CC BY 4.0
- hs2: „Stylized House“ von FireWolf – https://sketchfab.com/3d-models/stylized-house-a89396566b6f43f7a1796ff8cf45c1b7 – CC BY 4.0
- hs3: „House (WIP)“ von Michael Stöter – https://sketchfab.com/3d-models/house-wip-1f640845afe94c5096ff052d952d7fd1 – CC BY 4.0
- hs4: „Church“ von Rakshaan – https://sketchfab.com/3d-models/church-529528833b694171aca96cd83251c7dc – CC BY 4.0


## hs/hs2–hs9.glb – Häuser der übrigen Welten nach WORLDS_MASTER (Sketchfab, CC BY 4.0)
Aufbereitet mit `tools/make-zotik-houses.mjs`.
- hs2 e1 (Elaris): „RTS Elf House Lv2 - Proto Series“ von BitGem – https://sketchfab.com/3d-models/rts-elf-house-lv2-proto-series-1fa30c7a2b8043a18b1cf53c79d4b9cd – CC BY 4.0
- hs2 e2 (Elaris): „Treehouse concept“ von Piotr Pisiak – https://sketchfab.com/3d-models/treehouse-concept-2cb9edf4c11a4d52b4e3b0e8ac0d4fd9 – CC BY 4.0
- hs2 e3 (Elaris): „Mushroom Village - House“ von Ergoni – https://sketchfab.com/3d-models/mushroom-village-house-4597d460ff1d4ed795563293f83d39a8 – CC BY 4.0
- hs3 v1 (Valdoria): „Stilized house“ von D.Milekhin – https://sketchfab.com/3d-models/stilized-house-191a15100a9a487fa39540a208bed857 – CC BY 4.0
- hs3 v3 (Valdoria): „The Blacksmith's“ von Aartee – https://sketchfab.com/3d-models/the-blacksmiths-d93444656b204ddd8270b9a9be0d99ec – CC BY 4.0
- hs4 s1 (Solmera): „Stylized desert house“ von matasfizz – https://sketchfab.com/3d-models/stylized-desert-house-04bca46651cd4d2c8fbba51efb960251 – CC BY 4.0
- hs4 s2 (Solmera): „Arabic house 4“ von Anatoli Sechenikov Vasiliev – https://sketchfab.com/3d-models/arabic-house-4-e4069e94d7b64f8da969b2c1adb3e7b3 – CC BY 4.0
- hs6 f1 (Frosthain): „Snowy North American Chalet Cabin – Low Poly“ von ARTEL_3D – https://sketchfab.com/3d-models/snowy-north-american-chalet-cabin-low-poly-44ed4093f2904361898b9cbc3dcc1aa9 – CC BY 4.0
- hs6 f2 (Frosthain): „Building in Christmas“ von Kayozz – https://sketchfab.com/3d-models/building-in-christmas-c3b3e36981c04ae0b35b4a3c86862eee – CC BY 4.0
- hs7 i1 (Ignara): „The Blacksmith's“ von Aartee – https://sketchfab.com/3d-models/the-blacksmiths-d93444656b204ddd8270b9a9be0d99ec – CC BY 4.0
- hs7 i2 (Ignara): „Temple Langlois“ von Audrey Langlois – https://sketchfab.com/3d-models/temple-langlois-089b83ea6414475ab765c4c3473de358 – CC BY 4.0
- hs7 i3 (Ignara): „Free Stone Mage Tower“ von MarkoJantti – https://sketchfab.com/3d-models/free-stone-mage-tower-c5cb72c0bf994317912d45d2b61f7aa6 – CC BY 4.0
- hs8 n1 (Noctaris): „Decrepit Fantasy Neo-Gothic House“ von woutrodev – https://sketchfab.com/3d-models/decrepit-fantasy-neo-gothic-house-e79d3a15c51c4b78a47b93852aa4fabb – CC BY 4.0
- hs8 n2 (Noctaris): „FREE Gothic Victorian Mansion – 3D Environment“ von Hamanzz – https://sketchfab.com/3d-models/free-gothic-victorian-mansion-3d-environment-0149bead014141519fd8a0536c3cd3c7 – CC BY 4.0
- hs9 t1 (Astralis): „Elven tower“ von Maki – https://sketchfab.com/3d-models/elven-tower-46fd1ab3e63d43b89245f0d8ef01a472 – CC BY 4.0
- hs9 t2 (Elyndra): „Stylized Magic Tower“ von Alex.Latigun – https://sketchfab.com/3d-models/stylized-magic-tower-5c98a209e3b54912a87ef1d34f7b4be6 – CC BY 4.0
- hs9 t3 (Welt 11): „Tower Fantasy Style with Crystals“ von dexhort – https://sketchfab.com/3d-models/tower-fantasy-style-with-crystals-6709e06c25a646e3abb3ec6dc1d7f42a – CC BY 4.0
- pl k1 (Sprungplatten aller Welten): „Rock platform“ von manwolf2001 – https://sketchfab.com/3d-models/rock-platform-6f19bb29dd034781a3ff5bbc9045ab27 – CC BY 4.0

## Zotik, neue Figur (`zf/zotik2.glb`)

- Eigene Figur nach dem Master Sheet: Grundform aus dem eigenen Bild mit TRELLIS.2 Turbo (MIT-Lizenz) erzeugt; vereinfacht, Textur neu gebacken, Skelett, Gewichte und Animationen selbst in Blender gebaut (`tools/zotik-rig/1_grundform.py`, `2_rig.py`).

## Zotik als animierte Figur (`zf/zotik.glb`, nur noch mit `?zf1`)
Aufbereitet mit `tools/make-zotik-fox.mjs` und `tools/zotik-fox-recolor.py` (nach dem Zotik-Master-Sheet umgefärbt: grüne Augen, braune Lederweste, dunkle Hose; verkleinert).
- „KAI – The Little Fox Warrior (Animated)“ von Realidad Aumentada Empezando Desde Cero – https://sketchfab.com/3d-models/kai-the-little-fox-warrior-animated-aa56e447b578470b8d6b1b9587fd29ac – CC BY 4.0

## Gefährten als Anime-Figuren (`vf/*.glb`)
Aufbereitet mit `tools/make-zotik-vroid.mjs` (nach dem Zotik-Master-Sheet umgefärbt, verkleinert). Alle von alex94i60 (3D動漫風角色屋), CC BY 4.0:
- Mira: „【Anime Character】Arisa (Free / Unity 3D)“ – https://sketchfab.com/3d-models/284317925844496994d76ef4ea6024b6
- Lyra: „【Anime Character】Megumi (Free/V2/Unity 3D)“ – https://sketchfab.com/3d-models/7fd83ee73969460b9c64d6dcedc24f58, Haare aus „【Anime Character】Latifa (Free/Bustier/Unity 3D)“ – https://sketchfab.com/3d-models/6130164ff23f40a4b6358e11c2c5a3c8
- Nia: „【Anime Character / alex94i60】Youko (Free/Miko)“ – https://sketchfab.com/3d-models/bc240153cdfb40858317a4ec613cd804
- Rovan: „【Anime Character】Souta (Free / Unity 3D)“ – https://sketchfab.com/3d-models/fa79710a9b7b4bf79fe4bf63edd8cfd8
- Professorium: „【Anime Character / alex94i60】Akira (Free)“ – https://sketchfab.com/3d-models/4aaa6283e29641b2b680b9bd61c8d711
