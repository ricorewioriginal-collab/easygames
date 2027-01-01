// Vorgerendertes Kartenbild der Insel (für Minikarte und große Karte).
import { MAP_SIZE } from '../../../shared/src/constants';
import { MAP, POIS, ROADS, TOWN } from '../../../shared/src/mapdef';
import type { ColorMap } from '../render/terrain';
import type { Terrain } from '../../../shared/src/terrain';
import type { World } from '../../../shared/src/world';
import { Kind } from '../../../shared/src/pieces';

/** Untergrund der Orte auf der Karte je Insel-Art */
const TOWN_GROUND = { green: [0.42, 0.66, 0.26], frost: [0.86, 0.9, 0.95], desert: [0.8, 0.68, 0.46] } as const;

export function renderMapImage(colors: ColorMap, terrain: Terrain, world: World | null, size = 1024, houses: readonly { x: number; z: number; w: number; d: number; rot: number }[] = []): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  // Ortsflächen als Wiese malen, Straßen und Häuser kommen danach darüber
  const towns = POIS.filter((p) => TOWN[p.kind]);
  const img = g.createImageData(size, size);
  const tmp: [number, number, number] = [0, 0, 0];
  const nrm = { x: 0, y: 1, z: 0 };
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const wx = (x / size) * MAP_SIZE,
        wz = (y / size) * MAP_SIZE;
      colors.sample(wx, wz, tmp);
      for (const t of towns)
        if ((wx - t.x) ** 2 + (wz - t.z) ** 2 < (t.r + 14) ** 2 && Math.max(tmp[0], tmp[1], tmp[2]) - Math.min(tmp[0], tmp[1], tmp[2]) < 0.12) {
          const [r, gg, b] = TOWN_GROUND[MAP.theme];
          tmp[0] = r;
          tmp[1] = gg;
          tmp[2] = b;
        }
      terrain.normal(wx, wz, nrm);
      // Schummerung (Licht von Nordwest)
      const shade = 0.82 + (-nrm.x * 0.5 - nrm.z * 0.5) * 0.9 + nrm.y * 0.2;
      const o = (y * size + x) * 4;
      const h = terrain.height(wx, wz);
      const water = h < 3;
      img.data[o] = Math.min(255, tmp[0] * 255 * (water ? 1 : shade));
      img.data[o + 1] = Math.min(255, tmp[1] * 255 * (water ? 1 : shade));
      img.data[o + 2] = Math.min(255, tmp[2] * 255 * (water ? 1 : shade));
      if (water) {
        // Brandung, flaches Türkis, dann in Stufen tiefer (wie eine Seekarte)
        const d = 3 - h;
        const [r, gg, b] = d < 0.7 ? [226, 246, 240] : d < 3.5 ? [92, 210, 214] : d < 8 ? [46, 172, 208] : d < 16 ? [30, 138, 196] : [24, 116, 180];
        img.data[o] = r!;
        img.data[o + 1] = gg!;
        img.data[o + 2] = b!;
      }
      img.data[o + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  const k = size / MAP_SIZE;
  // Straßen: heller Rand, dunkler Belag – Landstraßen und Ortsstraßen
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const lines: { pts: [number, number][]; w: number }[] = ROADS.map((r) => ({ pts: r.map(([x, z]) => [x, z] as [number, number]), w: 7 }));
  for (const t of towns) {
    const d = TOWN[t.kind]!;
    g.fillStyle = '#d9d4c6';
    for (const [x0, z0, x1, z1] of d.plazas) g.fillRect((t.x + x0) * k, (t.z + z0) * k, (x1 - x0) * k, (z1 - z0) * k);
    for (const st of d.streets) lines.push({ pts: st.pts.map(([x, z]) => [t.x + x!, t.z + z!] as [number, number]), w: st.hw * 2 });
  }
  for (const pass of [0, 1])
    for (const l of lines) {
      g.strokeStyle = pass ? '#5d6070' : '#e9e4d6';
      g.lineWidth = Math.max(pass ? 2 : 3.4, (l.w + (pass ? 0 : 3)) * k);
      g.beginPath();
      l.pts.forEach(([x, z], i) => (i ? g.lineTo(x * k, z * k) : g.moveTo(x * k, z * k)));
      g.stroke();
    }
  // Häuser mit Schlagschatten und bunten Dächern
  const roofs = ['#e2674a', '#f0a646', '#7f8ee0', '#c95f8d', '#efe6d2', '#5fa6a0'];
  houses.forEach((b, i) => {
    for (const s of [1, 0]) {
      g.save();
      g.translate(b.x * k + s * 1.6, b.z * k + s * 1.8);
      g.rotate((-b.rot * Math.PI) / 2);
      g.fillStyle = s ? 'rgba(20,16,50,0.45)' : roofs[(i * 7) % roofs.length]!;
      g.fillRect((-b.w / 2) * k, (-b.d / 2) * k, b.w * k, b.d * k);
      if (!s) {
        g.fillStyle = 'rgba(0,0,0,0.14)';
        g.fillRect((-b.w / 2) * k, 0, b.w * k, (b.d / 2) * k);
      }
      g.restore();
    }
  });
  // übrige große Bauwerke (Türme, Hallen, Felsen)
  if (world) {
    g.fillStyle = 'rgba(70,62,96,0.55)';
    for (const p of world.pieces) {
      if (!p.alive || p.kind !== Kind.Block || p.destructible || p.hx < 2.5 || p.hz < 2.5) continue;
      if (houses.some((b) => Math.abs(b.x - p.x) < 9 && Math.abs(b.z - p.z) < 9)) continue;
      if (towns.some((t) => Math.hypot(t.x - p.x, t.z - p.z) < t.r)) continue;
      g.fillRect((p.x - p.hx) * k, (p.z - p.hz) * k, p.hx * 2 * k, p.hz * 2 * k);
    }
  }
  // Seilrutschen: gestrichelte Linie mit Punkten an den Masten
  for (const z of world?.zips ?? []) {
    g.strokeStyle = '#3ff2ff';
    g.fillStyle = '#3ff2ff';
    g.lineWidth = Math.max(1.5, 2.5 * k);
    g.setLineDash([5, 4]);
    g.beginPath();
    g.moveTo(z.x0 * k, z.z0 * k);
    g.lineTo(z.x1 * k, z.z1 * k);
    g.stroke();
    g.setLineDash([]);
    for (const [x, y] of [[z.x0, z.z0], [z.x1, z.z1]] as const) {
      g.beginPath();
      g.arc(x * k, y * k, 3, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Raster A–H / 1–8
  g.strokeStyle = 'rgba(255,255,255,0.12)';
  g.lineWidth = 1;
  for (let i = 1; i < 8; i++) {
    g.beginPath();
    g.moveTo((i * size) / 8, 0);
    g.lineTo((i * size) / 8, size);
    g.moveTo(0, (i * size) / 8);
    g.lineTo(size, (i * size) / 8);
    g.stroke();
  }
  return c;
}

/** Ortsnamen auf eine Karte schreiben. */
export function drawPoiLabels(g: CanvasRenderingContext2D, scale: number, ox = 0, oy = 0, font = 13): void {
  g.font = `italic 900 ${font}px 'Saira Condensed', system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const p of POIS) {
    const half = g.measureText(p.name).width / 2 + font * 0.3;
    const x = Math.max(half, Math.min(g.canvas.width - half, ox + p.x * scale)),
      y = oy + p.z * scale;
    g.lineJoin = 'round';
    g.lineWidth = font * 0.32;
    g.strokeStyle = 'rgba(26,12,86,0.9)';
    g.strokeText(p.name, x, y);
    g.fillStyle = '#fff';
    g.fillText(p.name, x, y);
  }
}
