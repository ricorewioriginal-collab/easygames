import type { SpaceKind } from '../core/types';

export interface BoardNode {
  id: number;
  x: number;
  y: number;
  z: number;
  kind: SpaceKind;
  /** Name der Ereignis-Art auf Ereignisfeldern */
  tag?: string;
  next: number[];
  /** Laufrichtung (Radiant) – für Schilder und Figurenblick */
  dir: number;
  seg: string;
}
export interface Hill {
  x: number;
  z: number;
  /** Radius der flachen Kuppe und Breite des Hangs */
  r: number;
  w: number;
  h: number;
}
export type CrownMode = 'move' | 'price' | 'tents';
export interface BoardDef {
  id: string;
  name: string;
  sub: string;
  stars: 1 | 2 | 3 | 4 | 5;
  /** Besonderheit des Bretts, ein Satz je Punkt */
  rules: string[];
  crown: CrownMode;
  /** Kreuzungen: Name → [x, z, Feld] */
  J: Record<string, [number, number, string]>;
  /** Wege: von, nach, Felder, Stützpunkte, Name (für Besonderheiten) */
  S: Array<[string, string, string, Array<[number, number]>, string?]>;
  start: string;
  /** Stellen, an denen die Krone stehen kann */
  sites: string[];
  hills: Hill[];
  /** Landform: Kreise, deren Vereinigung die Insel ergibt */
  land: Array<[number, number, number]>;
  music: string;
}
export interface Board {
  def: BoardDef;
  nodes: BoardNode[];
  start: number;
  sites: number[];
  /** Vorgänger je Feld */
  prev: number[][];
  /** Name der Kreuzung → Feld */
  named: Record<string, number>;
  /** Felder je Wegname */
  segs: Record<string, number[]>;
  size: number;
}
