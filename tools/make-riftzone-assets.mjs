/* Stellt die freien Assets für RIFTZONE zusammen → riftzone/client/public/assets/ (Lizenzen: riftzone/THIRD_PARTY.md).
   Alles stammt aus Dateien, die schon im Repo liegen (CC0 bzw. CC BY 4.0, Herkunft in den jeweiligen LIZENZ-Dateien):
     - pride-city-src/public/assets/cars → assets/cars/  Autos (CC BY 4.0, Comrade1280)
     - figuren/*.glb                → assets/figuren/   Menschen + 22 Bewegungen (Quaternius, CC0)
     - zotik/models/ph/ph.glb       → assets/nature.glb  Auswahl echter Bäume, Büsche, Felsen (Poly Haven CC0; Palme/Kaktus CC BY 4.0)
     - zotik/tex, pride-city, anmacha-funkparcours, Ground090_1K-JPG.zip → assets/tex/<name>_d.webp (1024 px) und _n.webp (512 px)
   Aufruf: GT=/pfad/node_modules (@gltf-transform/core, /extensions, /functions, sharp)  node tools/make-riftzone-assets.mjs */
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
const req = createRequire(path.join(process.env.GT || './node_modules', 'x.js'));
const { NodeIO } = req('@gltf-transform/core');
const { ALL_EXTENSIONS } = req('@gltf-transform/extensions');
const { prune, dedup } = req('@gltf-transform/functions');
const sharp = req('sharp');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'riftzone/client/public/assets');
fs.mkdirSync(path.join(OUT, 'figuren'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'tex'), { recursive: true });

// 1) Figuren
for (const f of ['mann.glb', 'frau.glb', 'anim.glb']) fs.copyFileSync(path.join(ROOT, 'figuren', f), path.join(OUT, 'figuren', f));

// 1b) Autos (CC BY 4.0, Comrade1280 – siehe THIRD_PARTY.md)
fs.mkdirSync(path.join(OUT, 'cars'), { recursive: true });
for (const c of ['sedan', 'hatchback', 'suv', 'pickup', 'offroad']) fs.copyFileSync(path.join(ROOT, 'pride-city-src/public/assets/cars', c + '.glb'), path.join(OUT, 'cars', c + '.glb'));

// 2) Natur: nur die Arten, die RIFTZONE zeigt
const KEEP = ['laub1', 'laub3', 'tanne1', 'tanne2', 'palme1', 'fels1', 'busch1', 'kaktus1'];
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(path.join(ROOT, 'zotik/models/ph/ph.glb'));
const scene = doc.getRoot().getDefaultScene() || doc.getRoot().listScenes()[0];
for (const n of scene.listChildren()) if (!KEEP.includes(n.getName().replace(/^p_/, ''))) { scene.removeChild(n); n.dispose(); }
await doc.transform(prune(), dedup());
await io.write(path.join(OUT, 'nature.glb'), doc);

// 3) Oberflächen (Reihenfolge = Ebene im Texturfeld, siehe client/src/render/surfaces.ts)
const tmp = fs.mkdtempSync('/tmp/rz-tex-');
execFileSync('unzip', ['-o', '-q', path.join(ROOT, 'Ground090_1K-JPG.zip'), 'Ground090_1K-JPG_Color.jpg', 'Ground090_1K-JPG_NormalGL.jpg', '-d', tmp]);
const Z = (n) => [`zotik/tex/${n}_d1k.jpg`, `zotik/tex/${n}_n.jpg`];
const TEX = {
  grass: Z('grass'), forest: Z('forest'), sand: Z('sand'), rock: Z('rock'), snow: Z('snow'), mud: Z('mud'),
  asphalt: ['pride-city/assets/world/asphalt_col.jpg', 'pride-city/assets/world/asphalt_nor.jpg'],
  desert: [path.join(tmp, 'Ground090_1K-JPG_Color.jpg'), path.join(tmp, 'Ground090_1K-JPG_NormalGL.jpg')],
  plaster: Z('plaster'), brick: Z('brick'), wood: Z('wood'), roof: Z('roof'), slate: Z('slate'),
  metal: ['anmacha-funkparcours/assets/tex/metal_d.jpg', 'anmacha-funkparcours/assets/tex/metal_n.jpg'],
  stone: Z('stone'), cobble: Z('cobble'),
};
for (const [name, [d, n]] of Object.entries(TEX)) {
  const abs = (p) => (path.isAbsolute(p) ? p : path.join(ROOT, p));
  await sharp(abs(d)).resize(1024, 1024, { fit: 'fill' }).webp({ quality: 80 }).toFile(path.join(OUT, 'tex', `${name}_d.webp`));
  await sharp(abs(n)).resize(512, 512, { fit: 'fill' }).webp({ quality: 85 }).toFile(path.join(OUT, 'tex', `${name}_n.webp`));
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log('RIFTZONE-Assets fertig:', OUT);
