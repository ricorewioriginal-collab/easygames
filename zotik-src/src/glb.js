// GLB-Lader für alle Zotik-Modelle: wie der three-Lader, dazu das Auspacken der beim Bauen gepackten Geometrie (glb-packen.mjs, EXT_meshopt_compression).
import { GLTFLoader as Lader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
export class GLTFLoader extends Lader { constructor(m) { super(m); this.setMeshoptDecoder(MeshoptDecoder); } }
