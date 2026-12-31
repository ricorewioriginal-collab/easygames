---
name: kollisionen-je-welt
description: Durchlauf-Messung je Welt (Stand 31.12. nach PR 1231), gewollt offen vs. echt
---
# Kollisionen je Welt (Stand nach #1231)

Messung: `node tools/test-zotik/durchlaufen.cjs <welt>` (sichtbare feste Teile, in die Zotik hineinlaufen kann), Häuser: `node tools/test-zotik/waende-haus.cjs` (von außen an jeder Wandstelle einlaufen: **alle Hauswände in allen Welten fest**, nur die Tür offen; Ausnahme: Welt 3 Haus (49,3) mit breiterer Türseite).

| Welt | Stellen | Einordnung |
|---|---|---|
| 1 | 47 | Torbogen/Portal am Weltende (0,-150) und flache Felsplatte: gewollt offen; Fels (24,-21) niedrig, begehbar. |
| 2 | 16 | Steinplatten, Rinde, Blumenwiese-Plattformen: gewollt begehbar. |
| 3 | 42 | Schmiede-/Werkbankdächer offen, Plätze: gewollt. Ein Haus (49,3) hat eine breite Türseite. |
| 4 | 12 | Säulen jetzt fest (149→12). Rest: Sprungplatten, flache Felsen. |
| 5 | 31 | nur aus der Messliste, nicht einzeln angesehen: Dünne Masten (1,2 m) und Platz in der Mitte: gewollt/flach. |
| 6 | 114 | Sprungplatten (versunkener Stein 6×6×3,5) und Verlies-Wand: gewollt begehbar (Sprungstrecke). |
| 7 | 29 | Basalt-Plattformen am Start und Portal (0,-150): gewollt offen. |
| 8 | 58 | Sprungplatten und Stein-Terrassen (stein2): gewollt begehbar; Säulen fest (207→58). |
| 9 | 25 | nur aus der Messliste, nicht einzeln angesehen: Plattformen und Stufen: gewollt. |
| 10 | 18 | nur aus der Messliste, nicht einzeln angesehen: Flache Plattformen: gewollt. |
| 11 | 29 | nur aus der Messliste, nicht einzeln angesehen: Endspiel-Plattformen: gewollt. |
| 13 | 0 | Keine Treffer. |
| 21 | 18 | nur aus der Messliste, nicht einzeln angesehen: Plattformen, Zugänge: gewollt. |
| 22 | 19 | nur aus der Messliste, nicht einzeln angesehen: Plattformen: gewollt. |
| 23 | 49 | Gebäude (bunt) mit Eingang und Unterwasser-Plattformen: gewollt offen; Fels (hexfels) beobachten. |
| 24 | 34 | Große Sandsteinhalle (34×38) mit Eingang; kleine Kisten: gewollt. |
| 25 | 130 | Turnier-Tribüne (begehbar als Treppe, gewollt); kleine Kisten/Fässer offen. |
| 26 | 60 | Marmorterrasse des Palasts (31×29) mit Stufen: gewollt begehbar. |
| 27 | 27 | Ecken und Türme fest (206→27); Rest sind Zugänge. |
| 28 | 3 | nur aus der Messliste, nicht einzeln angesehen: Fast frei (3). |
| 29 | 19 | nur aus der Messliste, nicht einzeln angesehen: Plattformen: gewollt. |
| 30 | 49 | Marktplatz-Holzbühne und Schmiede: gewollt. |
| 31 | 53 | Alabaster-Palast (31×12) mit Eingang und Stufen: gewollt. |
| 32 | 46 | nur aus der Messliste, nicht einzeln angesehen: Plätze und Kisten: gewollt. |
| 33 | 52 | nur aus der Messliste, nicht einzeln angesehen: Sendeplatz-Podest: gewollt. |
| 34 | 54 | Hütten mit Eingang, Holzstege (planke): gewollt. |
| 35 | 67 | Riesenbaumstämme und Holzbühnen: gewollt begehbar. |
| 36 | 43 | Kirche und Häuser mit Eingang: gewollt; Hauswände sind fest (Wandtest). |
| 37 | 20 | Gruft-Eingänge und Sand-Plattformen: gewollt. |
| 38 | 18 | nur aus der Messliste, nicht einzeln angesehen: Kleine Kisten: gewollt. |
| 39 | 27 | Schmiede mit offener Vorderseite (NPC Garn): gewollt; Schornsteine kleine Reste. |
| 40 | 12 | nur aus der Messliste, nicht einzeln angesehen: Kleine Reste. |

**Echt fehlend (behoben):** Ecken von Türmen/Gebäuden (solidBox), freistehende Teile 1,2–4,5 m, hohe Säulen und Felsen, lange dünne Mauern, Riesensteine.
**Gewollt offen:** Tore/Portale, Sprungplatten, Plattformen und Terrassen, Tribünen, offene Schmieden, Eingänge.
