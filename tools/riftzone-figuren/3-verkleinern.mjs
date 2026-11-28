// Schritt 3: Texturen als WebP (1024 px), Netze quantisieren → riftzone/client/public/assets/figuren/rb/.  GT=<node_modules mit @gltf-transform/* und sharp> node 3-verkleinern.mjs
import { createRequire } from 'module';import fs from 'fs';import path from 'path';
const req=createRequire(process.env.GT+'/x.js');
const {NodeIO}=req('@gltf-transform/core');const {ALL_EXTENSIONS}=req('@gltf-transform/extensions');const {prune,dedup,textureCompress,quantize,weld}=req('@gltf-transform/functions');const sharp=req('sharp');
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const inDir=new URL('./tmp/baked/', import.meta.url).pathname, outDir=new URL('../../riftzone/client/public/assets/figuren/rb/', import.meta.url).pathname;fs.mkdirSync(outDir,{recursive:true});
for(const f of fs.readdirSync(inDir).filter(f=>f.endsWith('.glb'))){
 const doc=await io.read(path.join(inDir,f));
 for(const m of doc.getRoot().listMaterials()){ if(m.getAlphaMode()==='BLEND'&&/opacity/i.test(m.getName())) m.setAlphaMode('MASK').setAlphaCutoff(0.45); }
 await doc.transform(dedup(),prune(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[1024,1024],quality:82}),quantize({quantizeSkin:false}));
 const name=f.replace(/_0(\d)\.glb$/,'$1.glb').toLowerCase();
 await io.write(path.join(outDir,name),doc);console.log(name,fs.statSync(path.join(outDir,name)).size);
}
