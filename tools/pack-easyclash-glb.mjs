// EASYCLASH: Modelle verkleinern (WebP-Texturen, quantisierte Geometrie, Figuren ohne eingebaute Bewegungen).
// npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions sharp, dann: node tools/pack-easyclash-glb.mjs <ordner> <texturgröße> [datei.glb …]
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {textureCompress,prune,dedup,quantize} from '@gltf-transform/functions';import sharp from 'sharp';import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const [, , dir,size,...fs2]=process.argv;
for(const f of (fs2.length?fs2:fs.readdirSync(dir).filter(x=>x.endsWith('.glb')))){const p=dir+'/'+f,a=fs.statSync(p).size;try{const d=await io.read(p);if(dir.endsWith('fig'))d.getRoot().listAnimations().forEach(x=>x.dispose());
await d.transform(prune({keepLeaves:true,keepAttributes:true}),dedup(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[+size,+size],quality:82}),quantize({quantizeWeight:8,quantizePosition:14,quantizeNormal:8}));
const b=await io.writeBinary(d);if(b.length<a)fs.writeFileSync(p,b);console.log(f,(a/1024)|0,'→',(b.length/1024)|0)}catch(e){console.log(f,'ERR',e.message.slice(0,120))}}
