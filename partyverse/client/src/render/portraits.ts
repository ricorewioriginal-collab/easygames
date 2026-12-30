import * as THREE from 'three';
import { CHARACTERS, type CharacterId } from '@shared/characters';
import { createCharacter, type HatId } from './characters';
import type { Engine } from './engine';

const urls = new Map<string, string>();
/** Porträts aller Figuren als Bilder für Anzeigen und Auswahl */
export function makePortraits(e: Engine, N = 192): void {
  const r = e.renderer, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 30), rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 });
  rt.texture.colorSpace = THREE.SRGBColorSpace;
  sc.add(new THREE.HemisphereLight(0xffffff, 0x8f86c8, 2.6));
  const l = new THREE.DirectionalLight(0xfff4e0, 2.6);
  l.position.set(2, 4, 5);
  sc.add(l);
  const old = r.getRenderTarget(), col = new THREE.Color(), al = r.getClearAlpha(), px = new Uint8Array(N * N * 4), c = document.createElement('canvas');
  r.getClearColor(col);
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  for (const ch of CHARACTERS) {
    const k = createCharacter(ch.id);
    k.root.rotation.y = 0.28;
    k.update(0.1);
    sc.add(k.root);
    const b = new THREE.Box3().setFromObject(k.root), h = Math.min(2.3, b.max.y);
    cam.position.set(0, h * 0.62, 5.1);
    cam.lookAt(0, h * 0.56, 0);
    r.setRenderTarget(rt);
    r.setClearColor(0x000000, 0);
    r.clear();
    r.render(sc, cam);
    r.readRenderTargetPixels(rt, 0, 0, N, N, px);
    const im = g.createImageData(N, N);
    for (let y = 0; y < N; y++) im.data.set(px.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4);
    // Farbraum: Ziel ist linear gespeichert
    for (let i = 0; i < im.data.length; i += 4) for (let j = 0; j < 3; j++) { const v = im.data[i + j]! / 255; im.data[i + j] = 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); }
    g.putImageData(im, 0, 0);
    urls.set(ch.id, c.toDataURL('image/png'));
    sc.remove(k.root);
    k.dispose();
  }
  r.setRenderTarget(old);
  r.setClearColor(col, al);
  rt.dispose();
}
export const portrait = (id: CharacterId): string => urls.get(id) ?? '';
export type { HatId };
