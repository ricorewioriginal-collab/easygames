/* RicoReWi World – feine Kollisionen: gemessene Kanten von Zäunen, Bänken, Pfosten, geparkten Autos und Deko (data/kollision.json, erzeugt mit
 *  tools/kollision/). Liegen in einem Raster von 8 m, damit auch tausend Teile auf dem Handy nichts kosten. Eintrag: [x0, x1, z0, z1, Höhe]. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}, R = 8, key = (x, z) => (Math.floor(x / R) + 500) * 1000 + Math.floor(z / R) + 500; const grid = new Map(); let n = 0;
  function add(k) { for (let x = Math.floor(k[0] / R); x <= Math.floor(k[1] / R); x++) for (let z = Math.floor(k[2] / R); z <= Math.floor(k[3] / R); z++) { const i = (x + 500) * 1000 + z + 500; if (!grid.has(i)) grid.set(i, []); grid.get(i).push(k); } n++; }
  async function load() { try { const r = await fetch('data/kollision.json'); if (r.ok) (await r.json()).forEach(add); } catch (e) { /* ohne Feinheiten spielbar */ } }
  /** Zellen rund um einen Punkt, jede Kante einmal */
  function each(x, z, r, f) { const x0 = Math.floor((x - r) / R), x1 = Math.floor((x + r) / R), z0 = Math.floor((z - r) / R), z1 = Math.floor((z + r) / R); for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const l = grid.get((i + 500) * 1000 + j + 500); if (l) for (const k of l) if (f(k)) return true; } return false; }
  /** Punkt aus allen Kanten herausschieben */
  function push(p, r, y) { each(p.x, p.z, r, k => { if (y && y > k[4] || !(p.x > k[0] - r && p.x < k[1] + r && p.z > k[2] - r && p.z < k[3] + r)) return false; const a = p.x - k[0] + r, b = k[1] + r - p.x, c = p.z - k[2] + r, d = k[3] + r - p.z, m = Math.min(a, b, c, d); if (m === a) p.x = k[0] - r; else if (m === b) p.x = k[1] + r; else if (m === c) p.z = k[2] - r; else p.z = k[3] + r; return false; }); }
  const hit = (x, z, r) => each(x, z, r, k => x > k[0] - r && x < k[1] + r && z > k[2] - r && z < k[3] + r);
  RW.Koll = { load, push, hit, add, get n() { return n; } }; void key;
})(typeof window !== 'undefined' ? window : globalThis);
