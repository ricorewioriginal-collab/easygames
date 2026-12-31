// Camper fürs Urwaldlager verkleinern: node pack-camp.mjs <ids>  (out/<id>.glb → anmacha-urwaldlager/models/leute/<id>.glb)
import {NodeIO,PropertyType} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTTextureWebP} from '@gltf-transform/extensions';
import {prune,dedup,compactPrimitive,weldPrimitive,simplifyPrimitive,meshopt,joinPrimitives} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptSimplifier,MeshoptDecoder} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
await MeshoptEncoder.ready;await MeshoptSimplifier.ready;await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const KEEP=['eyeBlinkLeft','eyeBlinkRight','jawOpen','mouthSmile','mouthFunnel','mouthFrown','browInnerUp','browDownLeft','browDownRight','eyeWideLeft','eyeWideRight'];
const FACE=/^(Skin|Mouth|Skin details|Eyebrows|Eyelashes|Teeth)/i;
const O=process.env.ZIEL||'/home/user/easygames/anmacha-urwaldlager/models/leute/';fs.mkdirSync(O,{recursive:true});
const HOSE={kalle:'#5a4f34',doc:'#2c4658'},HUT={bodo:'#8a6238',gisela:'#e6dabc',dieter:'#5a3a22',kalle:'#6a5230'},ROT='#8a2320';
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
async function hose(img,col){   // Waschung aus der Jeans nehmen: nur feine Struktur bleibt, Farbe neu
 const {data,info}=await sharp(Buffer.from(img)).removeAlpha().raw().toBuffer({resolveWithObject:true});const W=info.width,H=info.height,g=Buffer.alloc(W*H);for(let i=0;i<W*H;i++)g[i]=data[i*3]*.3+data[i*3+1]*.59+data[i*3+2]*.11;
 const bl=await sharp(g,{raw:{width:W,height:H,channels:1}}).blur(W/40).raw().toBuffer(),c=hex(col);const k=bl.length/(W*H);
 for(let i=0;i<W*H;i++){let l=(g[i]+18)/(bl[i*k]+18);l=.35+.65*l;l=Math.max(.45,Math.min(1.5,l*(.9+.1*bl[i*k]/140)));for(let q=0;q<3;q++)data[i*3+q]=Math.min(255,c[q]*l)}
 return sharp(data,{raw:{width:W,height:H,channels:3}}).png().toBuffer()}
async function pack(id){const d=await io.read('out/'+id+'.glb'),r=d.getRoot();d.createExtension(EXTTextureWebP).setRequired(true);const seen=new Set();r.listAnimations().forEach(a=>a.dispose());
 for(const m of r.listMeshes()){const names=m.getExtras().targetNames||[],keep=names.map((n,i)=>KEEP.includes(n)?i:-1).filter(i=>i>=0);
  for(const p of m.listPrimitives()){const n=p.getMaterial().getName();if(!p.getIndices()||p.getIndices().getCount()<3||/^(Tongue|Beard)$/.test(n)||/topstitch/.test(n)){m.removePrimitive(p);p.dispose();continue}
   p.listTargets().forEach((t,i)=>{if(!FACE.test(n)||!keep.includes(i)){p.removeTarget(t);t.dispose()}});p.setAttribute('TANGENT',null);compactPrimitive(p);
   const tri=p.getIndices().getCount()/3,ziel=/Teeth/.test(n)?900:/Shoes|Boot/.test(n)?1500:/Jeans legs/.test(n)?1900:/Fitted uniform shirt|Suit jacket/.test(n)?2900:/Cap$/.test(n)?700:/buttons/.test(n)?160:/scarf/i.test(n)?700:/^Eyes/.test(n)?700:/^Skin details/.test(n)?2000:/^Hair/.test(n)?3400:/^Skin$/.test(n)?9000:tri>4000?2500:0;
   if(ziel&&tri>ziel*1.15&&!(id==="mats"&&!/Skin|Teeth|Jeans|Hair/.test(n))){weldPrimitive(p);try{simplifyPrimitive(p,{simplifier:MeshoptSimplifier,ratio:ziel/tri,error:/^Skin$/.test(n)?.002:.01})}catch(e){process.stdout.write("["+n+" bleibt] ")}}}
  if(keep.length){m.setExtras({targetNames:keep.map(i=>names[i])});m.setWeights(keep.map(()=>0))}
  const f=m.listPrimitives().filter(p=>p.listTargets().length),rest=m.listPrimitives().filter(p=>!p.listTargets().length);
  if(!f.length){m.setExtras({});m.setWeights([])}else if(rest.length){const m2=d.createMesh('koerper');rest.forEach(p=>{m.removePrimitive(p);m2.addPrimitive(p)});for(const nd of r.listNodes())if(nd.getMesh()===m){const x=d.createNode('koerper').setMesh(m2).setSkin(nd.getSkin());(nd.getParentNode()||r.listScenes()[0]).addChild(x)}}}
 for(const mt of r.listMaterials()){const n=mt.getName();mt.setMetallicRoughnessTexture(null).setOcclusionTexture(null);const b=mt.getBaseColorTexture();
  if(/jeans/i.test(n)){mt.setBaseColorFactor([1,1,1,1]);if(b&&!seen.has(b)){b.setImage(await hose(b.getImage(),HOSE[id]||ROT)).setMimeType('image/png')}else if(!b){const c=hex(HOSE[id]||ROT).map(v=>(v/255)**2.2);mt.setBaseColorFactor([...c,1])}}
  if(n==='Hat'&&HUT[id]){if(b){const {data,info}=await sharp(Buffer.from(b.getImage())).removeAlpha().greyscale().normalise().raw().toBuffer({resolveWithObject:true}),c=hex(HUT[id]),o=Buffer.alloc(info.width*info.height*3),ch=info.channels;for(let i=0;i<info.width*info.height;i++)for(let q=0;q<3;q++)o[i*3+q]=Math.min(255,c[q]*(.55+.65*data[i*ch]/255));b.setImage(await sharp(o,{raw:{width:info.width,height:info.height,channels:3}}).png().toBuffer())}mt.setBaseColorFactor([1,1,1,1])}
  if(/^(Shoes|Boot shafts)/.test(n)&&!/lotte|mats/.test(id)&&!mt.getName().includes('x')){const f=mt.getBaseColorFactor();mt.setBaseColorFactor(b?[2.6,1.7,1.05,1].map((v,i)=>i<3?Math.min(1,v*f[i]):1):[.12,.065,.035,1])}
  if(b&&!seen.has(b)){seen.add(b);const max=/^Skin$/.test(n)?1024:/Hair|details/.test(n)?512:/Eyes/.test(n)?256:/lashes|brow|Teeth/i.test(n)?256:512;b.setImage(await sharp(Buffer.from(b.getImage())).resize(max,max,{fit:'inside',withoutEnlargement:true}).webp({quality:/^Skin$/.test(n)?86:80,alphaQuality:85}).toBuffer()).setMimeType('image/webp')}
  const nt=mt.getNormalTexture();if(nt&&!seen.has(nt)){seen.add(nt);const s=/^Skin$/.test(n)?512:/Uniform|jeans|jacket/i.test(n)?512:256;nt.setImage(await sharp(Buffer.from(nt.getImage())).resize(s,s,{fit:'inside',withoutEnlargement:true}).webp({quality:76}).toBuffer()).setMimeType('image/webp')}}
 const orph=()=>{const L=new Set();for(const m of r.listMeshes())for(const p of m.listPrimitives()){L.add(p.getIndices());p.listAttributes().forEach(a=>L.add(a));p.listTargets().forEach(t=>t.listAttributes().forEach(a=>L.add(a)))}for(const k of r.listSkins())L.add(k.getInverseBindMatrices());for(const a of r.listAccessors())if(!L.has(a))a.dispose()};orph();
 await d.transform(prune({propertyTypes:[PropertyType.ACCESSOR,PropertyType.MESH,PropertyType.TEXTURE,PropertyType.MATERIAL,PropertyType.BUFFER],keepLeaves:true}),dedup(),meshopt({encoder:MeshoptEncoder,level:'high'}));orph();await io.write(O+id+'.glb',d);let t=0;r.listMeshes().forEach(m=>m.listPrimitives().forEach(p=>t+=p.getIndices().getCount()/3));process.stdout.write(id+' '+(fs.statSync(O+id+'.glb').size/1e6).toFixed(2)+'MB '+Math.round(t)+'  ')}
for(const i of process.argv[2].split(','))await pack(i).catch(e=>console.log(i,'FAIL',e.message.slice(0,200)));
