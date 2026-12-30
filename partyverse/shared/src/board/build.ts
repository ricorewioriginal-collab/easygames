import type { SpaceKind } from '../core/types';
import { PASS_KINDS } from '../core/types';
import { BOARDS } from './boards';
import type { Board, BoardDef, BoardNode } from './types';

const KIND: Record<string, SpaceKind> = { b: 'blue', r: 'red', i: 'item', e: 'event', l: 'lucky', u: 'unlucky', v: 'vs', V: 'villain', k: 'bank', c: 'chaos', s: 'shop', g: 'ghost', h: 'station', t: 'gate', start: 'start' };

const smooth = (t: number): number => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
/** Geländehöhe ohne Wege (Hügel) */
export function hillHeight(def: BoardDef, x: number, z: number): number {
  let y = 0;
  for (const h of def.hills) y = Math.max(y, h.h * smooth(1 - (Math.hypot(x - h.x, z - h.z) - h.r) / h.w));
  return y;
}
/** > 0: Land, < 0: Wasser/Leere (in Metern bis zum Rand) */
export function landDist(def: BoardDef, x: number, z: number): number {
  let d = -1e9;
  for (const [cx, cz, r] of def.land) d = Math.max(d, r - Math.hypot(x - cx, z - cz));
  return d;
}

function curve(pts: Array<[number, number]>): (t: number) => [number, number] {
  // Catmull-Rom, nach Länge abgetastet
  const P = [pts[0]!, ...pts, pts[pts.length - 1]!];
  const S: Array<[number, number, number]> = [];
  let len = 0;
  const N = 40;
  for (let i = 1; i < P.length - 2; i++)
    for (let k = 0; k <= N; k++) {
      if (k === 0 && i > 1) continue;
      const t = k / N, a = P[i - 1]!, b = P[i]!, c = P[i + 1]!, d = P[i + 2]!;
      const f = (j: 0 | 1): number => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      const x = f(0), z = f(1), q = S[S.length - 1];
      if (q) len += Math.hypot(x - q[0], z - q[1]);
      S.push([x, z, len]);
    }
  return (t) => {
    const L = t * len;
    let i = S.findIndex((s) => s[2] >= L);
    if (i <= 0) i = 1;
    const a = S[i - 1]!, b = S[i]!, k = (L - a[2]) / Math.max(1e-6, b[2] - a[2]);
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };
}

function build(def: BoardDef): Board {
  const nodes: BoardNode[] = [];
  const named: Record<string, number> = {};
  const segs: Record<string, number[]> = {};
  const sites: number[] = [];
  const add = (x: number, z: number, code: string, seg: string): number => {
    const star = code.endsWith('*');
    if (star) code = code.slice(0, -1);
    const [c, tag] = code.split(':');
    const kind = KIND[c as string];
    if (!kind) throw new Error(`${def.id}: Feld „${code}“ unbekannt`);
    const id = nodes.length;
    nodes.push({ id, x, z, y: hillHeight(def, x, z), kind, ...(tag ? { tag } : {}), next: [], dir: 0, seg });
    if (star) sites.push(id);
    return id;
  };
  for (const [k, [x, z, c]] of Object.entries(def.J)) named[k] = add(x, z, c, '');
  for (const [a, b, codes, pts, name = ''] of def.S) {
    const A = nodes[named[a]!]!, B = nodes[named[b]!]!;
    const f = curve([[A.x, A.z], ...pts, [B.x, B.z]]);
    const list = codes.split(' ');
    let last = A;
    list.forEach((c, i) => {
      const [x, z] = f((i + 1) / (list.length + 1));
      const n = nodes[add(x, z, c, name)]!;
      last.next.push(n.id);
      last = n;
      if (name) (segs[name] ??= []).push(n.id);
    });
    last.next.push(B.id);
  }
  const prev: number[][] = nodes.map(() => []);
  for (const n of nodes) {
    for (const m of n.next) prev[m]!.push(n.id);
    const q = nodes[n.next[0]!]!;
    n.dir = Math.atan2(q.x - n.x, q.z - n.z);
  }
  return { def, nodes, start: named[def.start]!, sites, prev, named, segs, size: Math.max(...nodes.map((n) => Math.hypot(n.x, n.z))) };
}

const cache = new Map<string, Board>();
export function getBoard(id: string): Board {
  let b = cache.get(id);
  if (!b) {
    const def = BOARDS.find((d) => d.id === id);
    if (!def) throw new Error('Unbekanntes Brett: ' + id);
    cache.set(id, (b = build(def)));
  }
  return b;
}
export const isPass = (k: SpaceKind): boolean => PASS_KINDS.has(k);

/** Kürzeste Entfernung (in Feldern) von a nach b; Tore und Läden zählen nicht. */
export function distance(b: Board, from: number, to: number, open: (from: number, to: number) => boolean = () => true): number {
  const D = new Map<number, number>([[from, 0]]);
  const q = [from];
  while (q.length) {
    q.sort((x, y) => D.get(x)! - D.get(y)!);
    const n = q.shift()!;
    if (n === to) return D.get(n)!;
    for (const m of b.nodes[n]!.next) {
      if (!open(n, m)) continue;
      const d = D.get(n)! + (isPass(b.nodes[m]!.kind) ? 0 : 1);
      if (d < (D.get(m) ?? 1e9)) { D.set(m, d); q.push(m); }
    }
  }
  return 999;
}
