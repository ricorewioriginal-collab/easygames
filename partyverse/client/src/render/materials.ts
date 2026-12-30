import * as THREE from 'three';

/** Gemeinsame Materialien: glattes „Sammelfiguren“-Vinyl mit weichem Randlicht – reagiert auf Sonne, Himmel und Schatten. */
const cache = new Map<string, THREE.Material>();

/** Weiches Randlicht (Fresnel): Figuren heben sich plastisch vom Hintergrund ab. */
export const addRim = (sh: { fragmentShader: string }): void => {
  sh.fragmentShader = sh.fragmentShader.replace(
    '#include <opaque_fragment>',
    'float rimF = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);\n' +
      'outgoingLight += (diffuseColor.rgb * 0.5 + 0.12) * rimF * 0.45;\n#include <opaque_fragment>',
  );
};

/** Vinyl-Material in einer Farbe (zwischengespeichert, wird beim Aufräumen NICHT freigegeben). */
export function toon(
  color: number | string,
  opts: { emissive?: number; emissiveIntensity?: number; rough?: number; metal?: number } = {},
): THREE.MeshStandardMaterial {
  const key = `${new THREE.Color(color).getHexString()}|${opts.emissive ?? ''}|${opts.emissiveIntensity ?? ''}|${opts.rough ?? ''}|${opts.metal ?? ''}`;
  let m = cache.get(key) as THREE.MeshStandardMaterial | undefined;
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.rough ?? 0.42,
      metalness: opts.metal ?? 0,
      ...(opts.emissive !== undefined ? { emissive: opts.emissive, emissiveIntensity: opts.emissiveIntensity ?? 1 } : {}),
    });
    m.onBeforeCompile = addRim;
    m.customProgramCacheKey = () => 'vinyl-rim';
    m.userData.shared = true;
    cache.set(key, m);
  }
  return m;
}
export const FONT = '"Fredoka", "Baloo 2", "Segoe UI", system-ui, sans-serif';

/** Selbstleuchtendes Material (ohne Beleuchtung) */
export function glow(color: number | string, opacity = 1): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity });
  return m;
}

/** Gibt Geometrien, Materialien und Texturen einer Objekt-Hierarchie frei (außer als „shared“ markierte). */
export function disposeTree(root: THREE.Object3D): void {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.geometry && !mesh.geometry.userData.shared) mesh.geometry.dispose();
    const mats = mesh.material ? (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) : [];
    for (const m of mats) {
      if (m.userData.shared) continue;
      for (const k of Object.keys(m)) {
        const v = (m as unknown as Record<string, unknown>)[k];
        if (v instanceof THREE.Texture && !v.userData.shared) v.dispose();
      }
      m.dispose();
    }
    const sp = o as THREE.Sprite;
    if (sp.isSprite && sp.material.map && !sp.material.map.userData.shared) sp.material.map.dispose();
  });
  root.removeFromParent();
}

/** Text als Sprite (für Beschriftungen, Zahlen, Namensschilder) */
export function textSprite(
  text: string,
  opts: { color?: string; bg?: string; size?: number; width?: number } = {},
): THREE.Sprite {
  const size = opts.size ?? 64;
  const c = document.createElement('canvas');
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  g.font = `700 ${size}px ${FONT}`;
  const w = Math.ceil(g.measureText(text).width) + size * 0.8;
  c.width = w;
  c.height = size * 1.5;
  const g2 = c.getContext('2d') as CanvasRenderingContext2D;
  if (opts.bg) {
    g2.fillStyle = opts.bg;
    g2.beginPath();
    g2.roundRect(0, 0, c.width, c.height, size * 0.4);
    g2.fill();
  }
  g2.font = `700 ${size}px ${FONT}`;
  g2.fillStyle = opts.color ?? '#ffffff';
  g2.textAlign = 'center';
  g2.textBaseline = 'middle';
  g2.fillText(text, c.width / 2, c.height / 2 + size * 0.05);
  const tex = new THREE.CanvasTexture(c);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  const h = opts.width ? (opts.width * c.height) / c.width : 1;
  sp.scale.set(opts.width ?? c.width / c.height, h, 1);
  sp.renderOrder = 20;
  return sp;
}
