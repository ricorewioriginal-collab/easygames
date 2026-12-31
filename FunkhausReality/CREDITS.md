# Funkhaus Reality – Herkunft und Lizenzen

| Was | Datei(en) | Herkunft | Lizenz |
|---|---|---|---|
| Bewohner, Moderator, Bewegungen | `assets/people/r*.glb`, `rico.glb`, `anim_*.glb` | Microsoft Rocketbox Avatar Library, übernommen aus RicoReWi World und verkleinert (`tools/funkhaus-assets.py`) | MIT |
| Weitere Bewegungen (Schwimmen, Koffer ziehen, Training, Gesten) | `assets/people/anim2_*.glb` | MakeHuman/Rocketbox-Bewegungen, auf das Skelett der Bewohner übertragen (`tools/funkhaus/bewegungen.py`) | CC0 1.0 / MIT |
| Bade- und Freizeitkleidung | `assets/kleid/` | Körper und Kleidung aus MakeHuman, angepasst mit `tools/funkhaus/kleidung.py` | CC0 1.0 |
| Porträts | `assets/portraits/` | aus denselben Figuren im Spiel gerendert | MIT |
| Sofa, Sessel, Couchtisch, Stuhl, Pflanzen | `assets/furn/*.glb` | Poly Haven | CC0 1.0 |
| Holz | `assets/tex/wood_*` | Poly Haven „brown_planks_05“ | CC0 1.0 |
| Marmor, Samt, Leinen, Rasen, Gehwegplatten | `assets/tex/` | ambientCG | CC0 1.0 |
| Rinde | `assets/tex/bark_*` | ambientCG „Bark014“ | CC0 1.0 |
| Putz, Fels, Sand, Metallplatten | `assets/tex/plaster_*`, `rock_*`, `sand_*`, `metal_*` | Poly Haven | CC0 1.0 |
| Beton, Blattwerk, Hecke, Fliesen, Trennwand | `assets/tex/concrete_col.jpg`, sonst im Spiel gezeichnet | selbst erzeugt | CC0 1.0 |
| Häuser mit gebackenem Licht | `assets/haus/` | selbst gebaut (`tools/funkhaus/bau.js`, Licht mit Blender/Cycles) | eigenes Werk |
| Symbole | `icons.js` | Lucide | ISC |
| Wasserwellen | `assets/tex/water_nor.jpg` | selbst erzeugt | CC0 1.0 |
| Schrift Saira | `assets/fonts/` | Omnibus-Type | SIL Open Font License 1.1 |
| Sender-Logos | `logos/` | RicoReWi Radio | alle Rechte bei RicoReWi |
| 3D-Grafik und Bildeffekte | `drei.js` | three.js 0.188 und meshoptimizer, postprocessing, n8ao | MIT / Zlib / CC0 1.0 |

Haus, Garten, Arena, übrige Möbel, Regeln, Texte und Challenges sind selbst gebaut. Alle Bewohner sind erfundene, volljährige Personen; der Moderator RicoReWi ist nach dem Macher des Spiels gestaltet.

## Stimmen

`assets/stimmen/` ist mit [Piper](https://github.com/rhasspy/piper) (MIT) aus freien deutschen Modellen gerechnet: Kerstin und Thorsten (CC0) sowie Ramona, Eva K und Karlsson (M-AILABS-Datensatz, frei nutzbar). Keine echte Person aus dem Fernsehen wurde nachgeahmt. Neu rechnen: `tools/funkhaus-stimmen/` (`texte.mjs` sammelt alle Sätze, `bau.py` spricht und packt sie). Nach jeder Textänderung nötig, `tests/stimmen-tests.mjs` meldet fehlende Aufnahmen.
