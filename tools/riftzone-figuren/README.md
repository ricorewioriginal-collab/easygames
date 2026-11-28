# RIFTZONE-Figuren (realistisch)

Zwölf Figuren aus der [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox) (MIT),
umgebaut auf das Quaternius-Skelett aus `figuren/` – so laufen alle Bewegungen aus `anim.glb` und die Waffen-IK unverändert.
Ergebnis liegt im Repo: `riftzone/client/public/assets/figuren/rb/` (Lizenz dort in `LICENSE.md`).

1. `node 1-laden.mjs` – FBX und Texturen laden, mit FBX2glTF wandeln (devDependencies: `fbx2gltf`, `@gltf-transform/core`, `jpeg-js`, `pngjs`)
2. `CHROMIUM=… node 2-umbauen.mjs` – im Browser (`bake.html`): Rocketbox-Körper in die Ruhepose des Quaternius-Skeletts drehen,
   auf Beckenhöhe skalieren, Gewichte auf die Quaternius-Knochen umlegen, als GLB speichern
3. `GT=… node 3-verkleinern.mjs` – WebP-Texturen, Quantisierung

`tmp/` nicht einchecken. Zuordnung Outfit → Figur: `AVATARS` in `riftzone/client/src/render/humans.ts`.
