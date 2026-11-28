# RIFTZONE-Figuren (realistisch)

Zwölf Figuren aus der [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox) (MIT),
umgebaut auf das Quaternius-Skelett aus `figuren/` – so laufen alle Bewegungen aus `anim.glb` und die Waffen-IK unverändert.
Ergebnis liegt im Repo: `riftzone/client/public/assets/figuren/rb/` (Lizenz dort in `LICENSE.md`).

1. `node 1-laden.mjs` – FBX und Texturen laden, mit FBX2glTF wandeln (devDependencies: `fbx2gltf`, `@gltf-transform/core`, `jpeg-js`, `pngjs`)
2. `CHROMIUM=… node 2-umbauen.mjs` – im Browser (`bake.html`): Rocketbox-Körper in die Ruhepose des Quaternius-Skeletts drehen,
   auf Beckenhöhe skalieren, Gewichte auf die Quaternius-Knochen umlegen, als GLB speichern
3. `GT=… node 3-verkleinern.mjs` – WebP-Texturen, Quantisierung

`tmp/` nicht einchecken. Zuordnung Outfit → Figur: `AVATARS` in `riftzone/client/src/render/humans.ts`.

## Sketchfab-Helden (Outfits 12–23)

Zwölf eigene Helden (6 modern, 6 Fantasy) von Sketchfab, nur **CC BY 4.0**, keine Figuren aus anderen Spielen.
Liste mit Urhebern: `sketchfab/liste.json` (Eintrag `ohne` = Requisiten, die entfernt werden). Ergebnis: `riftzone/client/public/assets/figuren/sf/`.

1. `SKETCHFAB_TOKEN=… GT=… node sketchfab/1-vorbereiten.mjs` – GLB laden (Token nur als Umgebungsvariable, nie einchecken),
   Knochen erkennen (Mixamo, Character Creator, Biped, Rigify-ähnlich) und auf Quaternius-Namen umbenennen
2. `CHROMIUM=… node sketchfab/2-umbauen.mjs [id …]` – wie oben im Browser umbauen, dazu Blickrichtung und Bodenhöhe angleichen
3. `GT=… node sketchfab/3-verkleinern.mjs` – höchstens ~24k Dreiecke (meshoptimizer), WebP-Texturen, Quantisierung

Neue Figur: Eintrag in `liste.json`, Outfit in `riftzone/shared/src/cosmetics.ts`, Pfad in `AVATARS` (`humans.ts`), Zeile in `riftzone/THIRD_PARTY.md`.
