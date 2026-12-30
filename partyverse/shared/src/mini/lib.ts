import type { Rng } from '../rng';
import type { MiniType } from '../core/core';

/** Körper einer Figur in der Arena. Kamera schaut nach −z: Stick rechts = +x, Stick runter = +z. */
export interface Body {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  face: number;
  /** steht auf dem Boden */
  on: boolean;
  /** Zeitpunkt des Ausscheidens, 0 = dabei */
  out: number;
  stun: number;
  /** laufende Aktion für die Anzeige */
  act: '' | 'duck' | 'throw' | 'dash' | 'hold' | 'aim' | 'cheer' | 'press';
  at: number;
  cd: number;
}
export interface Ent { i: number; k: string; x: number; y: number; z: number; r?: number; s?: number }
/** Effekt: Art, Ort, Zusatz (Farbe des Spielers, Zahl …) */
export type Fx = [string, number, number, number, (number | string)?];
export interface Inp { x: number; y: number; a: boolean; b: boolean; A: boolean; B: boolean }
export const NOINP: Inp = { x: 0, y: 0, a: false, b: false, A: false, B: false };
export interface Base {
  t: number;
  p: Body[];
  pts: number[];
  e: Ent[];
  fx: Fx[];
  /** Unveränderliches (Feld, Strecke …): wird nur einmal übertragen */
  k?: unknown;
}
export interface Ctx { rng: Rng; T: number; n: number }
export type BotMem = Record<string, number>;
export interface Mini<S extends Base = Base> {
  id: string;
  name: string;
  icon: string;
  type: MiniType;
  desc: string;
  /** Was tun die Knöpfe? leer = nicht benutzt */
  how: { stick?: string; a?: string; b?: string };
  /** abweichende Bedienung für den Einzelnen bei 1 gegen 3 */
  solo?: { desc: string; stick?: string; a?: string; b?: string };
  time: number;
  music: string;
  /** Punkte in der Anzeige zeigen */
  show?: boolean;
  init(c: Ctx): S;
  step(s: S, inp: Inp[], dt: number, c: Ctx): void;
  bot(s: S, i: number, lvl: number, m: BotMem, c: Ctx): Partial<Inp>;
  done?(s: S): boolean;
  score(s: S): number[];
}
export const def = <S extends Base>(m: Mini<S>): Mini => m as unknown as Mini;

export const body = (x = 0, z = 0, y = 0, face = 0): Body => ({ x, y, z, vx: 0, vy: 0, vz: 0, face, on: true, out: 0, stun: 0, act: '', at: 0, cd: 0 });
export const base = (p: Body[]): Base => ({ t: 0, p, pts: p.map(() => 0), e: [], fx: [] });
export const ring = (n: number, r: number): Body[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + Math.PI / 4; return body(Math.sin(a) * r, Math.cos(a) * r, 0, a + Math.PI); });
export const row = (n: number, gap: number, z: number, face = Math.PI): Body[] => Array.from({ length: n }, (_, i) => body((i - (n - 1) / 2) * gap, z, 0, face));

export const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);
export const dist = (a: { x: number; z: number }, b: { x: number; z: number }): number => Math.hypot(a.x - b.x, a.z - b.z);
export const len = Math.hypot;
export const angDiff = (a: number, b: number): number => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

export const RAD = 0.5;
export const JUMP = 8.4;
const G = 23;

export interface Move { speed?: number; acc?: number; ice?: number }
/** Laufen: zielt auf Stick-Geschwindigkeit; „ice“ < 1 = rutschig */
export function walk(b: Body, i: Inp, dt: number, o: Move = {}): void {
  b.stun = Math.max(0, b.stun - dt);
  b.cd = Math.max(0, b.cd - dt);
  if (b.act && (b.at -= dt) <= 0) b.act = '';
  const sp = o.speed ?? 5.6;
  let x = i.x, y = i.y;
  const l = len(x, y);
  if (l > 1) { x /= l; y /= l; }
  if (b.stun > 0) x = y = 0;
  const k = 1 - Math.exp(-dt * (o.acc ?? 14) * (o.ice ?? 1) * (b.stun > 0 ? 0.35 : b.on ? 1 : 0.5));
  if (b.act !== 'dash') {
    b.vx += (x * sp - b.vx) * k;
    b.vz += (y * sp - b.vz) * k;
  }
  if (l > 0.15 && b.stun <= 0) b.face += angDiff(Math.atan2(x, y), b.face) * (1 - Math.exp(-dt * 16));
  b.x += b.vx * dt;
  b.z += b.vz * dt;
}
export function jump(b: Body, v = JUMP): boolean {
  if (!b.on || b.stun > 0) return false;
  b.vy = v;
  b.on = false;
  return true;
}
/** Schwerkraft gegen eine Bodenhöhe (null = Abgrund). Liefert true beim Aufkommen. */
export function fall(b: Body, floor: number | null, dt: number): boolean {
  const was = b.y;
  b.vy -= G * dt;
  b.y += b.vy * dt;
  if (floor !== null && b.vy <= 0 && was >= floor - 0.35 && b.y <= floor) {
    const landed = !b.on;
    b.y = floor;
    b.vy = 0;
    b.on = true;
    return landed;
  }
  b.on = false;
  return false;
}
/** Figuren schieben sich auseinander; bounce > 0 überträgt Schwung */
export function bump(p: Body[], bounce = 0.4, r = RAD, hit?: (a: number, b: number, v: number) => void): void {
  for (let i = 0; i < p.length; i++)
    for (let j = i + 1; j < p.length; j++) {
      const a = p[i]!, b = p[j]!;
      if (a.out || b.out || Math.abs(a.y - b.y) > 1.3) continue;
      const dx = b.x - a.x, dz = b.z - a.z, d = len(dx, dz) || 0.01;
      if (d >= r * 2) continue;
      const nx = dx / d, nz = dz / d, push = (r * 2 - d) / 2;
      a.x -= nx * push; a.z -= nz * push; b.x += nx * push; b.z += nz * push;
      const v = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
      if (v > 0) {
        const m = v * (0.5 + bounce * 0.5);
        a.vx -= nx * m; a.vz -= nz * m; b.vx += nx * m; b.vz += nz * m;
        hit?.(i, j, v);
      }
    }
}
export function keepRect(b: Body, w: number, d: number): void {
  if (b.x < -w) { b.x = -w; b.vx = Math.max(0, b.vx); } else if (b.x > w) { b.x = w; b.vx = Math.min(0, b.vx); }
  if (b.z < -d) { b.z = -d; b.vz = Math.max(0, b.vz); } else if (b.z > d) { b.z = d; b.vz = Math.min(0, b.vz); }
}
export function keepCircle(b: Body, r: number): boolean {
  const d = len(b.x, b.z);
  if (d <= r) return false;
  b.x *= r / d; b.z *= r / d;
  return true;
}
/** Hindernis-Kasten [x, z, halbe Breite, halbe Tiefe] */
export type Box = [number, number, number, number];
export function solid(b: { x: number; z: number }, boxes: Box[], r = RAD): boolean {
  let hit = false;
  for (const [x, z, w, d] of boxes) {
    const cx = clamp(b.x, x - w, x + w), cz = clamp(b.z, z - d, z + d);
    let dx = b.x - cx, dz = b.z - cz, l = len(dx, dz);
    if (l >= r) continue;
    hit = true;
    if (l < 1e-4) { dx = b.x - x || 0.01; dz = b.z - z; l = len(dx, dz); }
    b.x = cx + (dx / l) * r;
    b.z = cz + (dz / l) * r;
  }
  return hit;
}
export function dash(b: Body, v: number, t = 0.2, cd = 1): boolean {
  if (b.cd > 0 || b.stun > 0) return false;
  b.vx = Math.sin(b.face) * v;
  b.vz = Math.cos(b.face) * v;
  b.act = 'dash';
  b.at = t;
  b.cd = cd;
  return true;
}
export function knock(b: Body, fx: number, fz: number, v: number, stun: number, up = 4): void {
  const d = len(b.x - fx, b.z - fz) || 1;
  b.vx = ((b.x - fx) / d) * v;
  b.vz = ((b.z - fz) / d) * v;
  b.vy = up;
  b.on = false;
  b.stun = Math.max(b.stun, stun);
  b.act = '';
}
export const toward = (b: { x: number; z: number }, x: number, z: number, stop = 0.15): { x: number; y: number } => {
  const dx = x - b.x, dz = z - b.z, d = len(dx, dz);
  return d < stop ? { x: 0, y: 0 } : { x: dx / d, y: dz / d };
};
/** Der Nächste, der die Bedingung erfüllt (sonst −1) */
export const closest = (p: Body[], at: { x: number; z: number }, ok: (b: Body, i: number) => boolean): number => {
  let j = -1, d = 1e9;
  p.forEach((b, i) => { const q = dist(b, at); if (q < d && ok(b, i)) { d = q; j = i; } });
  return j;
};
export const alive = (s: Base): number[] => s.p.map((b, i) => (b.out ? -1 : i)).filter((i) => i >= 0);
/** Punktzahl für Ausscheidungs-Spiele: länger dabei = besser */
export const elim = (s: Base): number[] => s.p.map((b) => (b.out ? b.out : 1e4));
export const lastOne = (s: Base): boolean => alive(s).length <= 1;
export const kick = (s: Base, i: number, fx = 'aus'): void => { const b = s.p[i]!; if (!b.out) { b.out = Math.max(0.01, s.t); s.fx.push([fx, b.x, b.y, b.z, i]); } };
/** Alle paar Augenblicke neu nachdenken statt in jedem Bild */
export const think = (m: BotMem, s: Base, every: number): boolean => { if ((m['th'] ?? -1) > s.t) return false; m['th'] = s.t + every; return true; };
let ids = 1;
export const nid = (): number => (ids = (ids + 1) % 1e6);
/** Zittern, damit leichte Gegner ungenau sind (0 leicht … 2 schwer) */
export const err = (lvl: number, a: number): number => a * [1, 0.5, 0.15][lvl]!;
