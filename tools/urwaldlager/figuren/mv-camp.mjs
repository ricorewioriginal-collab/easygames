// Bewegungen: nur Knochen und Animationen, ohne Figur
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {prune,resample,meshopt} from '@gltf-transform/functions';import {MeshoptEncoder} from 'meshoptimizer';await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});
for(const[a,b]of[['mv_m','moves-m'],['mv_f','moves-f']]){const d=await io.read('out/'+a+'.glb'),r=d.getRoot();r.listMeshes().forEach(m=>m.dispose());r.listMaterials().forEach(m=>m.dispose());r.listTextures().forEach(m=>m.dispose());r.listSkins().forEach(m=>m.dispose());
let k=0;r.listAnimations().forEach(an=>an.listChannels().forEach(c=>{const n=c.getTargetNode()?.getName()||'';const p=c.getTargetPath();if(p==='weights'||p==='scale'||(p==='translation'&&n!=='Hips')||/(Index|Middle|Ring|Pinky|Thumb)4$|_End$/.test(n)){c.dispose();k++}}));
await d.transform(resample({tolerance:2e-3}),prune({keepLeaves:true}),meshopt({encoder:MeshoptEncoder,level:'high'}));await io.write('leute/'+b+'.glb',d);console.log(b,r.listAnimations().map(a=>a.getName()).join())}
