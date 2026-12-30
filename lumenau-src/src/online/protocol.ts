// Nachrichten der Echtzeit-Besuche. Reine Funktionen ohne Netz: alles von außen wird hier geprüft, bevor das Spiel es sieht.
import { BUILDING } from '../catalogs/buildings';
import { CROP, RECIPE } from '../catalogs/items';
import { MAP, newCityState } from '../core/city';
import type { Building, CityState, Rot } from '../core/types';

export const PROTO = 1;
export const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const HUNT_SECONDS = 45;
export const MAX_GUESTS = 7;
export const EMOTES = ['👋', '❤️', '😂', '👏', '🎉', '😮', '🙏', '💃'];

/** [uid, Gebäude, x, y, Drehung, Zustand 0 Baustelle/1 Bau/2 fertig, Vorgang, Restzeit in s (−1 = keine), Stufe, Filiale] */
export type Row = [number, string, number, number, number, number, string, number, number, string];
export interface PlayerInfo {
  pid: string;
  name: string;
  look: number;
  x: number;
  z: number;
}
export interface CityMsg {
  name: string;
  crest: string;
  slogan: string;
  level: number;
  light: number;
  mode: string;
  roads: string;
  sectors: string;
  rows: Row[];
}

// eslint-disable-next-line no-control-regex
export const cleanText = (t: unknown, max: number): string => (typeof t === 'string' ? t : '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max);
export const normCode = (t: unknown): string => String(t ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
export function makeCode(rnd: () => number = Math.random): string {
  let s = '';
  for (let i = 0; i < 6; i++) s += CODE_CHARS[Math.floor(rnd() * CODE_CHARS.length)];
  return s;
}
export const peerId = (code: string): string => `lumenau-${normCode(code)}`;

export function toRow(b: Building, now: number): Row {
  const until = b.state === 'building' ? b.readyAt : b.t;
  return [b.uid, b.def, b.x, b.y, b.rot, b.state === 'done' ? 2 : b.state === 'building' ? 1 : 0, b.job ?? '', until === undefined ? -1 : Math.max(0, Math.round((until - now) / 1000)), b.lvl ?? 1, b.fr ?? ''];
}
const int = (v: unknown, min: number, max: number): number | null => (typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : null);

export function fromRow(r: unknown, now: number): Building | null {
  if (!Array.isArray(r) || r.length < 10) return null;
  const [uid, def, x, y, rot, st, job, left, lvl, fr] = r as unknown[];
  const d = typeof def === 'string' ? BUILDING.get(def) : undefined;
  if (!d || int(uid, 1, 1e9) === null || int(x, 0, MAP - 1) === null || int(y, 0, MAP - 1) === null || int(rot, 0, 3) === null || int(st, 0, 2) === null) return null;
  const okJob = typeof job === 'string' && (job === 'sale' || CROP.has(job) || RECIPE.has(job) || /^o_[a-z_]{1,30}$/.test(job)) ? job : undefined;
  const sec = typeof left === 'number' && Number.isFinite(left) ? Math.max(-1, Math.min(1e7, left)) : -1;
  const b: Building = { uid: uid as number, def: d.id, x: x as number, y: y as number, rot: rot as Rot, state: (['site', 'building', 'done'] as const)[st as number]!, readyAt: 0 };
  if (b.state === 'building') b.readyAt = now + Math.max(0, sec) * 1000;
  else if (sec >= 0) b.t = now + sec * 1000;
  else if (d.rent) b.t = now;
  if (okJob) b.job = okJob;
  const l = int(lvl, 1, 3);
  if (l && l > 1) b.lvl = l;
  const f = cleanText(fr, 24);
  if (f) b.fr = f;
  return b;
}

export function cityMsg(s: CityState, now: number): CityMsg {
  return { name: s.name, crest: s.crest, slogan: s.slogan, level: s.level, light: s.light.stage, mode: s.mode, roads: s.roads.join(';'), sectors: s.sectors.join(';'), rows: s.buildings.map((b) => toRow(b, now)) };
}
function keys(str: unknown, max: number, lim: number): string[] {
  if (typeof str !== 'string') return [];
  const out = new Set<string>();
  for (const k of str.split(';').slice(0, max)) {
    const [x, y] = k.split(',').map(Number);
    if (int(x, 0, lim - 1) !== null && int(y, 0, lim - 1) !== null) out.add(`${x},${y}`);
  }
  return [...out];
}
/** Empfangene Stadt → Zustand zum Ansehen. Überschneidungen und Unbekanntes fallen weg. */
export function cityFromMsg(m: Partial<CityMsg>, now: number): CityState {
  const s = newCityState(cleanText(m.name, 24) || 'Freundesstadt', m.mode === 'nostalgic' ? 'nostalgic' : 'relaxed', now);
  s.crest = cleanText(m.crest, 8) || '🏰';
  s.slogan = cleanText(m.slogan, 60);
  s.level = int(m.level, 1, 999) ?? 1;
  s.light = { stage: int(m.light, 0, 5) ?? 0, got: {} };
  s.tutorial = 'done';
  s.roads = keys(m.roads, 3000, MAP);
  const sec = keys(m.sectors, 36, 6);
  if (sec.length) s.sectors = sec;
  s.buildings = [];
  applyRows(s, Array.isArray(m.rows) ? m.rows.slice(0, 2500) : [], [], now);
  return s;
}
/** Geänderte Gebäude übernehmen. */
export function applyRows(s: CityState, rows: unknown[], gone: unknown[], now: number): void {
  const map = new Map(s.buildings.map((b) => [b.uid, b]));
  for (const u of gone) if (typeof u === 'number') map.delete(u);
  for (const r of rows) {
    const b = fromRow(r, now);
    if (b) map.set(b.uid, b);
  }
  const taken = new Set<string>();
  s.buildings = [...map.values()].filter((b) => {
    const d = BUILDING.get(b.def)!, w = b.rot % 2 ? d.h : d.w, h = b.rot % 2 ? d.w : d.h, cells: string[] = [];
    if (b.x + w > MAP || b.y + h > MAP) return false;
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) cells.push(`${b.x + i},${b.y + j}`);
    if (cells.some((c) => taken.has(c))) return false;
    cells.forEach((c) => taken.add(c));
    return true;
  });
}

/** Merkt sich den zuletzt gesendeten Stand und liefert nur Änderungen. Reine Zeitfortschritte lösen nichts aus. */
export class Differ {
  private last = new Map<number, string>();
  private meta = '';
  private sig(b: Building): string {
    return `${b.def}|${b.x}|${b.y}|${b.rot}|${b.state}|${b.job ?? ''}|${b.t ?? 0}|${b.state === 'building' ? b.readyAt : 0}|${b.lvl ?? 1}|${b.fr ?? ''}`;
  }
  reset(s: CityState): void {
    this.last = new Map(s.buildings.map((b) => [b.uid, this.sig(b)]));
    this.meta = this.metaOf(s);
  }
  private metaOf(s: CityState): string {
    return `${s.roads.join(';')}#${s.sectors.join(';')}#${s.light.stage}#${s.level}#${s.name}`;
  }
  diff(s: CityState, now: number): { rows: Row[]; gone: number[]; meta?: { roads: string; sectors: string; light: number; level: number; name: string } } | null {
    const rows: Row[] = [], next = new Map<number, string>();
    for (const b of s.buildings) {
      const k = this.sig(b);
      next.set(b.uid, k);
      if (this.last.get(b.uid) !== k) rows.push(toRow(b, now));
    }
    const gone = [...this.last.keys()].filter((u) => !next.has(u));
    const m = this.metaOf(s), changed = m !== this.meta;
    this.last = next;
    this.meta = m;
    if (!rows.length && !gone.length && !changed) return null;
    return { rows, gone, ...(changed ? { meta: { roads: s.roads.join(';'), sectors: s.sectors.join(';'), light: s.light.stage, level: s.level, name: s.name } } : {}) };
  }
}
/** Einfache Bremse gegen Nachrichtenfluten: höchstens `rate` je Sekunde mit kurzem Puffer. */
export class Bucket {
  private n: number;
  private t = 0;
  constructor(private rate: number, private burst: number) {
    this.n = burst;
  }
  take(now: number): boolean {
    if (this.t) this.n = Math.min(this.burst, this.n + ((now - this.t) / 1000) * this.rate);
    this.t = now;
    if (this.n < 1) return false;
    this.n--;
    return true;
  }
}
