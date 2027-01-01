// Inseln im Browser: Höhenkarte laden (oder berechnen), Gelände und Farbkarte je Insel einmal aufbauen.
import { DEFAULT_MAP, MAP, mapById, useMap } from '../../../shared/src/mapdef';
import { Terrain, decodeHeights, setTerrain } from '../../../shared/src/terrain';
import { ColorMap } from '../render/terrain';
import { renderMapImage } from '../ui/mapimage';

interface Loaded {
  heights: Uint16Array | null;
  terrain: Terrain;
  colors: ColorMap;
}
const cache = new Map<string, Loaded>();
const raw = new Map<string, Uint16Array | null>();

/** Datei der vorberechneten Höhenkarte (Aurelia ohne Zusatz, damit alte Caches weiter passen) */
export const heightFile = (id: string): string => (id === DEFAULT_MAP ? 'heightmap.bin' : `heightmap-${id}.bin`);

/** Höhenkarte einer Insel laden (ohne sie zu aktivieren). Fehlt die Datei, wird später gerechnet. */
export async function fetchHeights(id: string): Promise<Uint16Array | null> {
  id = mapById(id).id;
  if (raw.has(id)) return raw.get(id)!;
  let u: Uint16Array | null = null;
  try {
    const res = await fetch(new URL(heightFile(id), document.baseURI).href);
    if (res.ok) {
      const buf = await res.arrayBuffer();
      if (buf.byteLength % 2 === 0) u = new Uint16Array(buf);
    }
  } catch {
    /* offline ohne Datei: rechnen */
  }
  raw.set(id, u);
  return u;
}

/** Insel aktivieren (synchron). Vorher mit fetchHeights() laden, sonst wird das Gelände berechnet (~2 s). */
export function activateMap(id: string | undefined): Loaded {
  const m = mapById(id);
  useMap(m.id);
  let l = cache.get(m.id);
  if (!l) {
    let heights = raw.get(m.id) ?? null;
    let terrain = heights ? new Terrain(decodeHeights(heights)) : new Terrain();
    if (heights && terrain.h.length !== heights.length) {
      heights = null;
      terrain = new Terrain();
    }
    l = { heights, terrain, colors: new ColorMap(terrain) };
    cache.set(m.id, l);
  }
  setTerrain(l.terrain);
  return l;
}

/** Die gerade aktive Insel */
export function currentMap(): Loaded {
  return activateMap(MAP.id);
}

const thumbs = new Map<string, string>();
/** Kleines Kartenbild einer Insel für die Inselwahl (einmal je Sitzung berechnet) */
export async function mapThumb(id: string): Promise<string> {
  const hit = thumbs.get(id);
  if (hit) return hit;
  await fetchHeights(id);
  const prev = MAP.id;
  const l = activateMap(id);
  let url = '';
  try {
    url = renderMapImage(l.colors, l.terrain, null, 320).toDataURL('image/webp', 0.82);
  } finally {
    activateMap(prev);
  }
  thumbs.set(id, url);
  return url;
}
