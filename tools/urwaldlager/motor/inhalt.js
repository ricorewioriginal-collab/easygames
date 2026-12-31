import * as K from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { clone as skelettKopie } from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshoptDecoder } from 'meshoptimizer';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, SMAAEffect, SMAAPreset, DepthOfFieldEffect, Effect, EffectAttribute, BlendFunction, GodRaysEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
window.THREE = Object.assign({}, K, { GLTFLoader, HDRLoader, skelettKopie, mergeGeometries, mergeVertices, MeshoptDecoder, EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, SMAAEffect, SMAAPreset, DepthOfFieldEffect, Effect, EffectAttribute, BlendFunction, N8AOPostPass });
