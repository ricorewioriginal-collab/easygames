// Grafikspeicher schonen: Texturen geladener Modelle vor dem Hochladen auf die Größe bringen, die das Gerät verträgt.
// 33 Figuren mit je drei 1024er-Texturen wären sonst fast 1 GB – Handys frieren dann ein oder entziehen dem Spiel die Grafik.
import * as THREE from 'three';

const limit = { color: 1024, other: 1024 };
export function setTextureBudget(profile: 'low' | 'medium' | 'high' | 'ultra'): void {
  limit.color = profile === 'low' ? 384 : profile === 'medium' ? 512 : 1024;
  limit.other = profile === 'low' ? 128 : profile === 'medium' ? 256 : 1024;
}

const SLOTS = ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'alphaMap'] as const;

export async function shrinkTextures<T extends THREE.Object3D>(root: T): Promise<T> {
  const todo = new Map<THREE.Texture['source'], { tex: THREE.Texture; max: number }>();
  root.traverse((o) => {
    const m = (o as THREE.Mesh).material;
    for (const x of m ? [m].flat() : []) {
      // Echtes Glas (Transmission) ließe Three.js die ganze Welt ein zweites Mal zeichnen und alle Shader neu bauen,
      // sobald es ins Bild kommt – das Spiel blieb dann stehen. Einfach durchscheinend sieht hier genauso gut aus.
      const g = x as THREE.MeshPhysicalMaterial;
      if (g.transmission > 0) {
        g.transmission = 0;
        g.transmissionMap = null;
        g.transparent = true;
        g.opacity = Math.min(g.opacity, 0.45);
        g.depthWrite = false;
      }
      for (const k of SLOTS) {
        const tex = (x as unknown as Record<string, THREE.Texture | null>)[k];
        if (!tex?.source) continue;
        const max = k === 'map' || k === 'emissiveMap' ? limit.color : limit.other;
        const old = todo.get(tex.source);
        if (!old || old.max < max) todo.set(tex.source, { tex, max });
      }
    }
  });
  await Promise.all(
    [...todo].map(async ([src, { tex, max }]) => {
      const img = src.data as ImageBitmap | HTMLImageElement | null;
      const big = img ? Math.max(img.width, img.height) : 0;
      if (!img || big <= max) return;
      try {
        const k = max / big;
        const small = await createImageBitmap(img, { resizeWidth: Math.max(1, Math.round(img.width * k)), resizeHeight: Math.max(1, Math.round(img.height * k)), resizeQuality: 'medium', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
        src.data = small;
        src.needsUpdate = true;
        tex.needsUpdate = true;
        (img as ImageBitmap).close?.();
      } catch {
        /* Browser ohne Verkleinern: Original behalten */
      }
    }),
  );
  return root;
}
