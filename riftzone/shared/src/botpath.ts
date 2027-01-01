// Wegsuche für Bots im Nahbereich: A* auf einem feinen Raster, das beim Suchen direkt aus der Kollisionswelt entsteht.
// Kennt Stockwerke, Treppen, Türen, Absätze zum Hochklettern und Sprünge nach unten. Gesucht wird nur, wenn ein Bot
// festhängt oder sein Ziel auf einem anderen Stockwerk liegt – das normale Laufen übernehmen die Taster in bot.ts.
import { CLIMB_MAX, STEP_HEIGHT, WATER_LEVEL } from './constants';
import { Kind, isRampLike, isSolid, rampHeight } from './pieces';
import type { World } from './world';

export interface PathPoint {
  x: number;
  y: number;
  z: number;
  /** hier muss gesprungen bzw. geklettert werden */
  jump: boolean;
}

const STEP = 0.6;
const R = 0.4;
const HEAD = 1.75;
/** Tiefer springt kein Bot freiwillig */
const MAX_DROP = 5;
const MAX_NODES = 3200;
/** So weit weg gilt der Bot bei fernen Zielen als befreit */
const ESCAPE = 15;

/** 0 = frei, 1 = nur eine geschlossene Tür, 2 = blockiert */
function blocked(w: World, x: number, z: number, y: number): 0 | 1 | 2 {
  let res: 0 | 1 | 2 = 0;
  w.query(x - R, z - R, x + R, z + R, (p) => {
    if (res === 2 || !isSolid(p)) return;
    const cx = Math.max(p.x - p.hx, Math.min(x, p.x + p.hx)),
      cz = Math.max(p.z - p.hz, Math.min(z, p.z + p.hz));
    if ((cx - x) ** 2 + (cz - z) ** 2 >= R * R) return;
    if (isRampLike(p.kind)) {
      const h = rampHeight(p, cx, cz);
      if (h <= y + STEP_HEIGHT || h - 0.35 >= y + HEAD) return;
    } else if (p.y + p.hy <= y + STEP_HEIGHT || p.y - p.hy >= y + HEAD - 0.02) return;
    res = p.kind === Kind.Door ? 1 : 2;
  });
  return res;
}

interface Node {
  ix: number;
  iz: number;
  y: number;
  g: number;
  h: number;
  jump: boolean;
  prev: Node | null;
  done: boolean;
}

/** Weg von a zum Ziel. ty = null: Höhe egal. Liegt das Ziel weiter weg, endet der Weg im Freien Richtung Ziel. */
export function findPath(w: World, ax: number, ay: number, az: number, tx: number, ty: number | null, tz: number): PathPoint[] | null {
  const far = Math.hypot(tx - ax, tz - az) > ESCAPE + 5;
  const X = (i: number): number => ax + i * STEP,
    Z = (i: number): number => az + i * STEP;
  const heur = (x: number, y: number, z: number): number => Math.hypot(tx - x, tz - z) + (ty === null || far ? 0 : Math.abs(ty - y) * 1.5);
  const seen = new Map<number, Node>();
  const heap: Node[] = [];
  const f = (n: Node): number => n.g + n.h * 1.15;
  const push = (n: Node): void => {
    let i = heap.push(n) - 1;
    while (i > 0) {
      const q = (i - 1) >> 1;
      if (f(heap[q]!) <= f(n)) break;
      heap[i] = heap[q]!;
      i = q;
    }
    heap[i] = n;
  };
  const pop = (): Node => {
    const top = heap[0]!,
      last = heap.pop()!;
    if (heap.length) {
      let i = 0;
      for (;;) {
        let c = i * 2 + 1;
        if (c >= heap.length) break;
        if (c + 1 < heap.length && f(heap[c + 1]!) < f(heap[c]!)) c++;
        if (f(heap[c]!) >= f(last)) break;
        heap[i] = heap[c]!;
        i = c;
      }
      heap[i] = last;
    }
    return top;
  };
  const key = (ix: number, iz: number, y: number): number => ((ix + 512) * 1024 + iz + 512) * 256 + ((Math.round(y / 1.5) + 64) & 255);
  const start: Node = { ix: 0, iz: 0, y: ay, g: 0, h: heur(ax, ay, az), jump: false, prev: null, done: false };
  seen.set(key(0, 0, ay), start);
  push(start);
  let end: Node | null = null;
  for (let n = 0; heap.length && n < MAX_NODES; n++) {
    const c = pop();
    if (c.done) continue;
    c.done = true;
    const x = X(c.ix),
      z = Z(c.iz);
    if (far ? Math.hypot(x - ax, z - az) > ESCAPE : Math.hypot(x - tx, z - tz) < 1.3 && (ty === null || Math.abs(c.y - ty) < 1.5)) {
      end = c;
      break;
    }
    for (let d = 0; d < 8; d++) {
      const dx = [1, 1, 0, -1, -1, -1, 0, 1][d]!,
        dz = [0, 1, 1, 1, 0, -1, -1, -1][d]!;
      const ix = c.ix + dx,
        iz = c.iz + dz;
      if (Math.abs(ix) > 60 || Math.abs(iz) > 60) continue;
      const nx = X(ix),
        nz = Z(iz);
      let cost = dx && dz ? STEP * 1.414 : STEP;
      let jump = false;
      let y = c.y;
      const b = blocked(w, nx, nz, c.y);
      if (b === 1) cost += 1;
      else if (b === 2) {
        // niedriges Hindernis: hinaufspringen oder klettern (nur geradeaus)
        if (dx && dz) continue;
        const top = w.groundAt(nx, nz, R, c.y + CLIMB_MAX - STEP_HEIGHT - 0.1).h;
        if (top <= c.y + STEP_HEIGHT || blocked(w, nx, nz, top) || blocked(w, x, z, top)) continue;
        y = top;
        jump = true;
        cost += 2.5;
      }
      if (!jump) y = w.groundAt(nx, nz, R, c.y).h;
      if (c.y - y > MAX_DROP || (y < WATER_LEVEL - 1.4 && c.y > WATER_LEVEL)) continue;
      if (c.y - y > 1.5) cost += (c.y - y) * 0.6;
      const k = key(ix, iz, y);
      const g = c.g + cost;
      const old = seen.get(k);
      if (old && (old.done || old.g <= g)) continue;
      const node: Node = { ix, iz, y, g, h: heur(nx, y, nz), jump, prev: c, done: false };
      seen.set(k, node);
      push(node);
    }
  }
  if (!end) return null;
  const out: PathPoint[] = [];
  for (let c: Node | null = end; c && c.prev; c = c.prev) out.push({ x: X(c.ix), y: c.y, z: Z(c.iz), jump: c.jump });
  return out.reverse();
}
