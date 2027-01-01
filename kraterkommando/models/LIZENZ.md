# 3D-Modelle in Kraterkommando

Bewegungen, Requisiten und Poly-Haven-Inhalte stehen unter **CC0 1.0 – gemeinfrei** (https://creativecommons.org/publicdomain/zero/1.0/).
Die 16 Figuren und vier Pflanzenmodelle stehen unter **CC BY 4.0** (siehe unten, Namensnennung nötig).
Aufbereitet mit `tools/make-kraterkommando-assets.mjs` (Requisiten ohne Bilddateien).

## Figuren – Ordner `fig/` (Sketchfab, CC BY 4.0)

Ausgangspunkt sind die auf das Quaternius-Skelett umgebauten RIFTZONE-Figuren (`riftzone/app/assets/figuren/sf/`), für Kraterkommando
mit `tools/make-kraterkommando-figuren.mjs` weiter vereinfacht, zusammengefasst und mit kleineren WebP-Texturen versehen.
Alle stehen unter **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/):

- `raumfahrerin.glb`: „Space Engineer F Rigged“ von **tegnemaskin** – https://sketchfab.com/3d-models/98282a36702941d3941941def844bd68
- `wukong.glb`: „Rigged Monkey Warrior“ von **Ar3Designer** – https://sketchfab.com/3d-models/eb387ab9e2534c36a4dc465afdae1261
- `technikerin.glb`: „Sci Fi Labor Worker Woman“ von **Flavor** – https://sketchfab.com/3d-models/25347fad949c425e8408c70d9fe90f3c
- `beowulf.glb`: „Viking - rigged for animation“ von **Andy Woodhead** – https://sketchfab.com/3d-models/79321179bafb4d558f0cd6a4a014ba9a
- `supersoldier.glb`: „SCI-FI SuperSoldier - Game-ready“ von **SihaGames** – https://sketchfab.com/3d-models/09e0bd9c9715463584cd847d9b30a140 (Helm-Netz von Udon-San)
- `artus.glb`: „Old king armor“ von **Pedro B. Goulart (Pebegou)** – https://sketchfab.com/3d-models/f5a4479d211e49d49937b55fd9478e85
- `neonlaeufer.glb`: „Cyberpunk character“ von **3d_Bob** – https://sketchfab.com/3d-models/019f4b3fd3c74ed0bc6c8dbe9cd50d51
- `robin.glb`: „Game ready Pirate Hunter / Viking / Medieval man“ von **Chenuka Wijesundara** – https://sketchfab.com/3d-models/9f51d396733b451bab550b406b067805 (Jacke von Leon.Steiner)
- `ork.glb`: „Orc Warrior“ von **SamThePie** – https://sketchfab.com/3d-models/b69a4206ea934b8f84fb8da696bc3a44
- `minotaurus.glb`: „Minotaur Berserker - Free Game-Ready Character“ von **Yury Misiyuk (Tim0)** – https://sketchfab.com/3d-models/42da47ae59574ed5a6b86b49734294cc
- `samurai.glb`: „Shadowflame Samurai“ von **dark_igorek** – https://sketchfab.com/3d-models/03def921ed814b3a9de5c5962b86a45c
- `zugriff.glb`: „S.W.A.T. Operator“ von **SpatialNeglect** – https://sketchfab.com/3d-models/9e82fabf26194896b5ad4a364d864eab (Ausrüstungsteile von ErhanMatur, Bzovius, SrGeneroso, shedmon, Albin, Mayess)
- `anubis.glb`: „Anubis“ von **Nedd_Nelson** – https://sketchfab.com/3d-models/94fa7d5dd0b84398a811d3c4c57315b2
- `schattenmagier.glb`: „PBR Shadowkin Mage (Rigged)“ von **Ferocious Industries** – https://sketchfab.com/3d-models/7aab96637055455297d158584b1602cd
- `dracula.glb`: „The Vampire Aristocrat-male“ von **milakpro** – https://sketchfab.com/3d-models/666fe6c7d1b04c64927eae2c99ede2c5
- `speerwache.glb`: „Armored Guard Knight Rig“ von **DM-913** – https://sketchfab.com/3d-models/b7bba7eddb13470b88eb8b24531cb6b3

Bewegungen (`bewegung.glb`): **Quaternius** (https://quaternius.com), **CC0**.

## Requisiten (Kenney, CC0) – `props.glb`

Bäume, Felsen, Fass und Kiste aus **Kenney** (https://kenney.nl) *Fantasy Town Kit* (tree, tree-high, tree-high-round, tree-crooked, rock-large),
*Mini Forest* (rocks-high), *Mini Dungeon* (barrel, chest) und *Graveyard Kit* (pine-fall-crooked).
Die Farbtextur ist in Vertexfarben eingebrannt, damit das Spiel sie je Karte einfärben kann.

## Natur – `natur.glb`

Auswahl aus `zotik/models/ph/ph.glb`, zusammengestellt mit `tools/make-kraterkommando-natur.mjs`. Bäume, Büsche, Felsen und Pflanzen von **Poly Haven** (https://polyhaven.com), **CC0**.

Unter **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/), vereinfacht und verkleinert:

- „Realistic Palm Tree 4 Free“ von **Next Spring** – https://sketchfab.com/3d-models/realistic-palm-tree-4-free-917c18d6b2d04d33950dea6e20bc074f (`palme1`)
- „Realistic HD Saguaro cactus (28/30)“ von **PlantCatalog** – https://sketchfab.com/3d-models/386db8a965c443c390b91e2cc2528c7c (`kaktus1`)
- „Realistic HD Saguaro cactus (9/30)“ von **PlantCatalog** – https://sketchfab.com/3d-models/98c0ece0c70b40e09c9c69446047cab5 (`kaktus2`)
- „Fly Agaric Mushroom“ von **Timothy Hsu** – https://sketchfab.com/3d-models/d6c3876f091b4de49a38553a177bab0f (`pilz2`)

## Texturen – Ordner `../tex/`

Boden-, Fels- und Mauertexturen (Farbe `_d`, Normalen `_n`) von **Poly Haven** (https://polyhaven.com), **CC0**, auf 512 px verkleinert.

## Schrift – Ordner `../schrift/`

**Barlow**, **Barlow Condensed** von The Barlow Project Authors (https://github.com/jpt/barlow), **SIL Open Font License 1.1** (https://openfontlicense.org).

Die Kartenbilder in `../karten/` sind Aufnahmen aus dem Spiel (`tools/make-kraterkommando-karten.cjs`).
